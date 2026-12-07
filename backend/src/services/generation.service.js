// import { z } from "zod";
// import { prisma } from "../config/prisma.js";
// import { completeText } from "../config/ai.js";
// import { buildStudyPrompt } from "../prompts/study.prompt.js";
// import { finishUsage, releaseUsage, reserveUsage } from "./quota.service.js";
// import { AiError } from "../utils/AiError.js";
// import { toUserMessage } from "../utils/toUserMessage.js";

// const MAX_CHARS_PER_BATCH = 30000;
// const MAX_BATCHES = 6;
// const MIN_VALID_QUESTIONS = 3;

// const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

// // ---------- validation ----------
// const digit = z.union([z.number(), z.string().regex(/^\d$/).transform(Number)]).pipe(z.number().int().min(0).max(3));

// const questionSchema = z.object({
//   question: z.string().trim().min(5).max(500),
//   options: z.array(z.string().trim().min(1).max(300)).length(4),
//   correctIndex: digit,
//   explanation: z.string().trim().max(800).optional().default(""),
//   slideNumber: z.number().int().positive().nullish(),
// });

// const flashcardSchema = z.object({
//   front: z.string().trim().min(1).max(300),
//   back: z.string().trim().min(1).max(800),
// });

// function shuffle(arr) {
//   const a = [...arr];
//   for (let i = a.length - 1; i > 0; i--) {
//     const j = Math.floor(Math.random() * (i + 1));
//     [a[i], a[j]] = [a[j], a[i]];
//   }
//   return a;
// }

// function parseJson(text) {
//   const t = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
//   const start = t.indexOf("{");
//   const end = t.lastIndexOf("}");
//   if (start === -1 || end === -1) throw new Error("No JSON object found");
//   return JSON.parse(t.slice(start, end + 1));
// }

// // keeps good items, drops bad ones (the AI is never trusted blindly)
// function cleanResult(raw, { minSlide, maxSlide }) {
//   const questions = [];
//   for (const q of Array.isArray(raw?.questions) ? raw.questions : []) {
//     const p = questionSchema.safeParse(q);
//     if (!p.success) continue;
//     const d = p.data;
//     if (new Set(d.options.map((o) => o.toLowerCase())).size !== 4) continue; // duplicate options

//     const inRange = d.slideNumber && d.slideNumber >= minSlide && d.slideNumber <= maxSlide;
//     questions.push({
//       text: d.question,
//       explanation: d.explanation,
//       slideNumber: inRange ? d.slideNumber : null,
//       // the AI tends to put the right answer first, so shuffle
//       options: shuffle(d.options.map((text, i) => ({ text, isCorrect: i === d.correctIndex }))),
//     });
//   }

//   const flashcards = [];
//   for (const f of Array.isArray(raw?.flashcards) ? raw.flashcards : []) {
//     const p = flashcardSchema.safeParse(f);
//     if (p.success) flashcards.push(p.data);
//   }

//   const summary = typeof raw?.summary === "string" ? raw.summary.trim().slice(0, 4000) : "";
//   return { summary, questions, flashcards };
// }

// // ---------- batching ----------
// function buildBatches(chunks) {
//   const batches = [];
//   let cur = { chunks: [], chars: 0 };

//   for (const c of chunks) {
//     const text = c.text.slice(0, MAX_CHARS_PER_BATCH);
//     const len = text.length + 20;
//     if (cur.chunks.length && cur.chars + len > MAX_CHARS_PER_BATCH) {
//       batches.push(cur);
//       cur = { chunks: [], chars: 0 };
//     }
//     cur.chunks.push({ slideNumber: c.slideNumber, text });
//     cur.chars += len;
//   }
//   if (cur.chunks.length) batches.push(cur);
//   return batches;
// }

// async function generateBatch(batch, opts, ctx) {
//   const slidesText = batch.chunks.map((c) => `[Slide ${c.slideNumber}]\n${c.text}`).join("\n\n");
//   const prompt = buildStudyPrompt({ ...opts, slidesText });
//   const range = {
//     minSlide: batch.chunks[0].slideNumber,
//     maxSlide: batch.chunks[batch.chunks.length - 1].slideNumber,
//   };

//   ctx.calls++;
//   let text = await completeText(prompt);
//   try {
//     return cleanResult(parseJson(text), range);
//   } catch {
//     // one repair attempt if the JSON was broken
//     ctx.calls++;
//     text = await completeText({
//       ...prompt,
//       user: `${prompt.user}\n\nIMPORTANT: your previous answer was not valid JSON. Return ONLY one valid JSON object.`,
//     });
//     try {
//       return cleanResult(parseJson(text), range);
//     } catch {
//       throw new AiError("The AI answer could not be understood. Please try again.");
//     }
//   }
// }

// // ---------- main entry ----------
// /** Expects the document to be in GENERATING status already (claimed by the caller). */
// export async function runGeneration(documentId) {
//   const doc = await prisma.document.findUnique({ where: { id: documentId } });
//   if (!doc || doc.status !== "GENERATING") return;

//   const usage = await reserveUsage(doc.userId, doc.id);
//   const ctx = { calls: 0 };

//   try {
//     const chunks = await prisma.documentChunk.findMany({
//       where: { documentId },
//       orderBy: { slideNumber: "asc" },
//       select: { slideNumber: true, text: true },
//     });
//     if (chunks.length === 0) throw new AiError("No text was found in this document.");

//     const allBatches = buildBatches(chunks);
//     const batches = allBatches.slice(0, MAX_BATCHES);
//     const totalChars = batches.reduce((n, b) => n + b.chars, 0);

//     const questionTotal = clamp(chunks.length, 5, 15);
//     const flashcardTotal = clamp(chunks.length, 6, 20);

//     const results = [];
//     for (const batch of batches) {
//       const share = batch.chars / totalChars;
//       const r = await generateBatch(
//         batch,
//         {
//           language: doc.language,
//           questionCount: batches.length === 1 ? questionTotal : Math.max(3, Math.round(questionTotal * share)),
//           flashcardCount: batches.length === 1 ? flashcardTotal : Math.max(3, Math.round(flashcardTotal * share)),
//           summarySentences: batches.length === 1 ? "5-8" : "3-4",
//         },
//         ctx
//       );
//       results.push({ batch, ...r });
//     }

//     // merge
//     const seenQ = new Set();
//     const questions = results
//       .flatMap((r) => r.questions)
//       .filter((q) => {
//         const key = q.text.toLowerCase();
//         if (seenQ.has(key)) return false;
//         seenQ.add(key);
//         return true;
//       })
//       .sort((a, b) => (a.slideNumber ?? 9999) - (b.slideNumber ?? 9999));

//     const seenF = new Set();
//     const flashcards = results
//       .flatMap((r) => r.flashcards)
//       .filter((f) => {
//         const key = f.front.toLowerCase();
//         if (seenF.has(key)) return false;
//         seenF.add(key);
//         return true;
//       });

//     if (questions.length < MIN_VALID_QUESTIONS) {
//       throw new AiError("The AI could not create a good quiz from this content. Please try again.");
//     }

//     let summary =
//       results.length === 1
//         ? results[0].summary
//         : results
//             .map((r) => {
//               const first = r.batch.chunks[0].slideNumber;
//               const last = r.batch.chunks[r.batch.chunks.length - 1].slideNumber;
//               return `• ${first}-${last}: ${r.summary}`;
//             })
//             .join("\n");

//     if (allBatches.length > batches.length) {
//       const lastUsed = batches[batches.length - 1].chunks.at(-1).slideNumber;
//       summary += `\n\n(Only slides 1-${lastUsed} were used because the document is very long.)`;
//     }

//     await prisma.$transaction([
//       prisma.quiz.create({
//         data: {
//           documentId,
//           title: `${doc.title} - Quiz`,
//           questions: {
//             create: questions.map((q, i) => ({
//               text: q.text,
//               type: "MULTIPLE_CHOICE",
//               explanation: q.explanation || null,
//               slideNumber: q.slideNumber,
//               order: i,
//               options: { create: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })) },
//             })),
//           },
//         },
//       }),
//       prisma.flashcard.createMany({
//         data: flashcards.map((f) => ({ documentId, front: f.front, back: f.back })),
//       }),
//       prisma.document.update({
//         where: { id: documentId },
//         data: { status: "DONE", summary, errorMessage: null },
//       }),
//     ]);

//     await finishUsage(usage.id, ctx.calls);
//   } catch (err) {
//     await releaseUsage(usage.id);
//     await prisma.document
//       .updateMany({ where: { id: documentId }, data: { status: "FAILED", errorMessage: toUserMessage(err) } })
//       .catch(() => {});
//   }
// }
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { completeText } from "../config/ai.js";
import { buildStudyPrompt } from "../prompts/study.prompt.js";
import { finishUsage, releaseUsage, reserveUsage } from "./quota.service.js";
import { summarizeChunks, summaryOperations } from "./summarizer.service.js";
import { buildBatches, parseJson, slidesToText } from "../utils/batches.js";
import { AiError } from "../utils/AiError.js";
import { toUserMessage } from "../utils/toUserMessage.js";

const MAX_CHARS_PER_BATCH = 30000;
const MAX_BATCHES = 6;
const MIN_VALID_QUESTIONS = 3;

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

// ---------- validation ----------
const digit = z.union([z.number(), z.string().regex(/^\d$/).transform(Number)]).pipe(z.number().int().min(0).max(3));

const questionSchema = z.object({
  question: z.string().trim().min(5).max(500),
  options: z.array(z.string().trim().min(1).max(300)).length(4),
  correctIndex: digit,
  explanation: z.string().trim().max(800).optional().default(""),
  slideNumber: z.number().int().positive().nullish(),
});

const flashcardSchema = z.object({
  front: z.string().trim().min(1).max(300),
  back: z.string().trim().min(1).max(800),
});

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// keeps good items, drops bad ones (the AI is never trusted blindly)
function cleanResult(raw, { minSlide, maxSlide }) {
  const questions = [];
  for (const q of Array.isArray(raw?.questions) ? raw.questions : []) {
    const p = questionSchema.safeParse(q);
    if (!p.success) continue;
    const d = p.data;
    if (new Set(d.options.map((o) => o.toLowerCase())).size !== 4) continue; // duplicate options

    const inRange = d.slideNumber && d.slideNumber >= minSlide && d.slideNumber <= maxSlide;
    questions.push({
      text: d.question,
      explanation: d.explanation,
      slideNumber: inRange ? d.slideNumber : null,
      // the AI tends to put the right answer first, so shuffle
      options: shuffle(d.options.map((text, i) => ({ text, isCorrect: i === d.correctIndex }))),
    });
  }

  const flashcards = [];
  for (const f of Array.isArray(raw?.flashcards) ? raw.flashcards : []) {
    const p = flashcardSchema.safeParse(f);
    if (p.success) flashcards.push(p.data);
  }

  return { questions, flashcards };
}

async function generateBatch(batch, opts, ctx) {
  const prompt = buildStudyPrompt({ ...opts, slidesText: slidesToText(batch) });
  const range = {
    minSlide: batch.chunks[0].slideNumber,
    maxSlide: batch.chunks[batch.chunks.length - 1].slideNumber,
  };

  ctx.calls++;
  let text = await completeText(prompt);
  try {
    return cleanResult(parseJson(text), range);
  } catch {
    // one repair attempt if the JSON was broken
    ctx.calls++;
    text = await completeText({
      ...prompt,
      user: `${prompt.user}\n\nIMPORTANT: your previous answer was not valid JSON. Return ONLY one valid JSON object.`,
    });
    try {
      return cleanResult(parseJson(text), range);
    } catch {
      throw new AiError("The AI answer could not be understood. Please try again.");
    }
  }
}

// ---------- main entry ----------
/** Expects the document to be in GENERATING status already (claimed by the caller). */
export async function runGeneration(documentId) {
  const doc = await prisma.document.findUnique({ where: { id: documentId } });
  if (!doc || doc.status !== "GENERATING") return;

  const usage = await reserveUsage(doc.userId, doc.id);
  const ctx = { calls: 0 };

  try {
    const chunks = await prisma.documentChunk.findMany({
      where: { documentId },
      orderBy: { slideNumber: "asc" },
      select: { slideNumber: true, text: true },
    });
    if (chunks.length === 0) throw new AiError("No text was found in this document.");

    const batches = buildBatches(chunks, MAX_CHARS_PER_BATCH).slice(0, MAX_BATCHES);
    const totalChars = batches.reduce((n, b) => n + b.chars, 0);

    const questionTotal = clamp(chunks.length, 5, 15);
    const flashcardTotal = clamp(chunks.length, 6, 20);

    // 1) quiz + flashcards
    const results = [];
    for (const batch of batches) {
      const share = batch.chars / totalChars;
      const r = await generateBatch(
        batch,
        {
          language: doc.language,
          questionCount: batches.length === 1 ? questionTotal : Math.max(3, Math.round(questionTotal * share)),
          flashcardCount: batches.length === 1 ? flashcardTotal : Math.max(3, Math.round(flashcardTotal * share)),
        },
        ctx
      );
      results.push(r);
    }

    const seenQ = new Set();
    const questions = results
      .flatMap((r) => r.questions)
      .filter((q) => {
        const key = q.text.toLowerCase();
        if (seenQ.has(key)) return false;
        seenQ.add(key);
        return true;
      })
      .sort((a, b) => (a.slideNumber ?? 9999) - (b.slideNumber ?? 9999));

    const seenF = new Set();
    const flashcards = results
      .flatMap((r) => r.flashcards)
      .filter((f) => {
        const key = f.front.toLowerCase();
        if (seenF.has(key)) return false;
        seenF.add(key);
        return true;
      });

    if (questions.length < MIN_VALID_QUESTIONS) {
      throw new AiError("The AI could not create a good quiz from this content. Please try again.");
    }

    // 2) smart summary: best effort, so a failed summary never blocks the quiz
    let summary = null;
    try {
      summary = await summarizeChunks(chunks, doc.language, ctx);
    } catch (err) {
      console.warn("Summary generation failed:", err?.message);
    }

    // 3) save everything at once
    await prisma.$transaction([
      prisma.quiz.create({
        data: {
          documentId,
          title: `${doc.title} - Quiz`,
          questions: {
            create: questions.map((q, i) => ({
              text: q.text,
              type: "MULTIPLE_CHOICE",
              explanation: q.explanation || null,
              slideNumber: q.slideNumber,
              order: i,
              options: { create: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })) },
            })),
          },
        },
      }),
      prisma.flashcard.createMany({
        data: flashcards.map((f) => ({ documentId, front: f.front, back: f.back })),
      }),
      ...(summary ? summaryOperations(documentId, summary) : []),
      prisma.document.update({
        where: { id: documentId },
        data: { status: "DONE", errorMessage: null },
      }),
    ]);

    await finishUsage(usage.id, ctx.calls);
  } catch (err) {
    await releaseUsage(usage.id);
    await prisma.document
      .updateMany({ where: { id: documentId }, data: { status: "FAILED", errorMessage: toUserMessage(err) } })
      .catch(() => {});
  }
}