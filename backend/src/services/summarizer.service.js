import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { completeText, isAiConfigured } from "../config/ai.js";
import { buildMergePrompt, buildSummaryPrompt } from "../prompts/summary.prompt.js";
import { buildBatches, parseJson, slidesToText } from "../utils/batches.js";
import { ApiError } from "../utils/ApiError.js";
import { AiError } from "../utils/AiError.js";
import { finishUsage, getQuota, releaseUsage, reserveUsage } from "./quota.service.js";

const MAX_CHARS_PER_BATCH = 24000;
const MAX_BATCHES = 8;
const MAX_TAKEAWAYS = 8;

const slideSchema = z.object({
  slideNumber: z
    .union([z.number(), z.string().regex(/^\d+$/).transform(Number)])
    .pipe(z.number().int().positive()),
  title: z.string().trim().max(120).optional().default(""),
  points: z.array(z.string().trim().min(1).max(300)).min(1).max(8),
});

// keeps the good items and drops the bad ones; the AI is never trusted blindly
function cleanSummary(raw, { minSlide, maxSlide }) {
  const overview = typeof raw?.overview === "string" ? raw.overview.trim().slice(0, 4000) : "";

  const takeaways = (Array.isArray(raw?.takeaways) ? raw.takeaways : [])
    .filter((x) => typeof x === "string")
    .map((x) => x.trim())
    .filter((x) => x.length > 3)
    .map((x) => x.slice(0, 300))
    .slice(0, 10);

  const seen = new Set();
  const slides = [];
  for (const s of Array.isArray(raw?.slides) ? raw.slides : []) {
    const p = slideSchema.safeParse(s);
    if (!p.success) continue;
    const d = p.data;
    if (d.slideNumber < minSlide || d.slideNumber > maxSlide || seen.has(d.slideNumber)) continue;
    seen.add(d.slideNumber);
    slides.push({ slideNumber: d.slideNumber, title: d.title || null, points: d.points.slice(0, 3) });
  }

  return { overview, takeaways, slides };
}

async function summarizeBatch(batch, language, part, parts, ctx) {
  const prompt = buildSummaryPrompt({ slidesText: slidesToText(batch), language, part, parts });
  const range = {
    minSlide: batch.chunks[0].slideNumber,
    maxSlide: batch.chunks[batch.chunks.length - 1].slideNumber,
  };

  ctx.calls++;
  let text = await completeText(prompt);
  try {
    return cleanSummary(parseJson(text), range);
  } catch {
    // one repair attempt if the JSON was broken
    ctx.calls++;
    text = await completeText({
      ...prompt,
      user: `${prompt.user}\n\nIMPORTANT: your previous answer was not valid JSON. Return ONLY one valid JSON object.`,
    });
    try {
      return cleanSummary(parseJson(text), range);
    } catch {
      throw new AiError("The AI answer could not be understood. Please try again.");
    }
  }
}

async function mergeOverview(overviews, language, ctx) {
  try {
    ctx.calls++;
    const text = await completeText(buildMergePrompt({ overviews, language }));
    const merged = parseJson(text)?.overview;
    if (typeof merged === "string" && merged.trim().length > 20) return merged.trim().slice(0, 4000);
  } catch {
    // fall back to the plain parts below
  }
  return overviews.join("\n\n");
}

/** chunks: [{ slideNumber, text }] -> { overview, takeaways, slides: [{ slideNumber, title, points }] } */
export async function summarizeChunks(chunks, language, ctx) {
  const all = buildBatches(chunks, MAX_CHARS_PER_BATCH);
  const batches = all.slice(0, MAX_BATCHES);

  const results = [];
  for (let i = 0; i < batches.length; i++) {
    results.push(await summarizeBatch(batches[i], language, i + 1, batches.length, ctx));
  }

  const overviews = results.map((r) => r.overview).filter(Boolean);
  let overview = overviews.length <= 1 ? overviews[0] ?? "" : await mergeOverview(overviews, language, ctx);

  // takeaways: take them round-robin from every part so the whole document is represented
  const takeaways = [];
  const seen = new Set();
  const longest = Math.max(0, ...results.map((r) => r.takeaways.length));
  for (let i = 0; i < longest && takeaways.length < MAX_TAKEAWAYS; i++) {
    for (const r of results) {
      const item = r.takeaways[i];
      if (item && !seen.has(item.toLowerCase()) && takeaways.length < MAX_TAKEAWAYS) {
        seen.add(item.toLowerCase());
        takeaways.push(item);
      }
    }
  }

  const slides = results.flatMap((r) => r.slides).sort((a, b) => a.slideNumber - b.slideNumber);

  if (!overview && slides.length === 0) {
    throw new AiError("The AI could not summarize this content. Please try again.");
  }

  if (all.length > batches.length) {
    const lastUsed = batches[batches.length - 1].chunks.at(-1).slideNumber;
    overview += `\n\n(Only slides 1-${lastUsed} were summarized because the document is very long.)`;
  }

  return { overview, takeaways, slides };
}

// database operations that store a summary (used inside a transaction)
export function summaryOperations(documentId, summary) {
  return [
    // a new summary replaces the old per-slide summaries
    prisma.documentChunk.updateMany({ where: { documentId }, data: { title: null, points: [] } }),
    ...summary.slides.map((s) =>
      prisma.documentChunk.updateMany({
        where: { documentId, slideNumber: s.slideNumber },
        data: { title: s.title, points: s.points },
      })
    ),
    prisma.document.update({
      where: { id: documentId },
      data: { summary: summary.overview || null, takeaways: summary.takeaways },
    }),
  ];
}

// ---------- "Create smart summary" for an existing document ----------
const running = new Set();

export async function regenerateSummary(userId, documentId) {
  if (!isAiConfigured()) throw new ApiError(503, "AI is not available right now. Please try again later.");

  const doc = await prisma.document.findFirst({
    where: { id: documentId, userId },
    select: { id: true, status: true, language: true },
  });
  if (!doc) throw new ApiError(404, "Document not found");
  if (!["PARSED", "DONE"].includes(doc.status)) throw new ApiError(409, "This document is not ready yet");
  if (running.has(documentId)) throw new ApiError(409, "The summary is already being created");

  const quota = await getQuota(userId);
  if (quota.remaining <= 0) {
    throw new ApiError(429, `Daily limit reached (${quota.limit} per day). Please try again tomorrow.`);
  }

  running.add(documentId);
  const usage = await reserveUsage(userId, documentId);
  const ctx = { calls: 0 };

  try {
    const chunks = await prisma.documentChunk.findMany({
      where: { documentId },
      orderBy: { slideNumber: "asc" },
      select: { slideNumber: true, text: true },
    });
    if (chunks.length === 0) throw new AiError("No text was found in this document.");

    const summary = await summarizeChunks(chunks, doc.language, ctx);
    await prisma.$transaction(summaryOperations(documentId, summary));
    await finishUsage(usage.id, ctx.calls);
  } catch (err) {
    await releaseUsage(usage.id);
    // 422 (not 5xx) so the friendly message reaches the app even in production
    throw err instanceof AiError ? new ApiError(422, err.message) : err;
  } finally {
    running.delete(documentId);
  }
}