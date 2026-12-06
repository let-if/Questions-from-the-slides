// import path from "path";
// import { prisma } from "../config/prisma.js";
// import { UPLOAD_DIR } from "../config/multer.js";
// import { parseFile } from "../services/parser.service.js";
// import { ParseError } from "../utils/ParseError.js";
// import { toUserMessage } from "../utils/toUserMessage.js";
// import { runGeneration } from "../services/generation.service.js";
// import { getQuota } from "../services/quota.service.js";
// import { isAiConfigured } from "../config/ai.js";
// const MAX_PAGES = 300;
// const MIN_TEXT_CHARS = 50;
// const MAX_CONCURRENT = 2;

// // ---------- tiny in-memory queue ----------
// let running = 0;
// const pending = [];

// function next() {
//   while (running < MAX_CONCURRENT && pending.length > 0) {
//     const task = pending.shift();
//     running++;
//     task()
//       .catch((err) => console.error("Job error:", err))
//       .finally(() => {
//         running--;
//         next();
//       });
//   }
// }

// export function enqueueDocument(documentId) {
//   pending.push(() => processDocument(documentId));
//   next();
// }

// // ---------- the job ----------
// function toUserMessage(err) {
//   if (err instanceof ParseError) return err.message;
//   if (err?.name === "PasswordException") return "This PDF is password protected. Remove the password and upload it again.";
//   console.error("Parsing failed:", err);
//   return "We could not read this file. Please try another file.";
// }

// export async function processDocument(documentId) {
//   // claim it: only one worker can move UPLOADED/FAILED -> PARSING
//   const claimed = await prisma.document.updateMany({
//     where: { id: documentId, status: { in: ["UPLOADED", "FAILED"] } },
//     data: { status: "PARSING", errorMessage: null },
//   });
//   if (claimed.count === 0) return;

//   try {
//     const doc = await prisma.document.findUnique({ where: { id: documentId } });
//     if (!doc) return;

//     const ext = path.extname(doc.fileUrl).toLowerCase();
//     const slides = await parseFile(path.join(UPLOAD_DIR, doc.fileUrl), ext);

//     if (slides.length > MAX_PAGES) {
//       throw new ParseError(`This file has ${slides.length} pages. The maximum is ${MAX_PAGES}.`);
//     }

//     const chunks = slides.filter((s) => s.text.length > 0);
//     const totalChars = chunks.reduce((n, c) => n + c.text.length, 0);
//     if (totalChars < MIN_TEXT_CHARS) {
//       throw new ParseError(
//         "No readable text was found. Scanned or image-only files are not supported yet."
//       );
//     }

//     await prisma.$transaction([
//       prisma.documentChunk.deleteMany({ where: { documentId } }),
//       prisma.documentChunk.createMany({
//         data: chunks.map((c) => ({ documentId, slideNumber: c.slideNumber, text: c.text })),
//       }),
//       prisma.document.update({
//         where: { id: documentId },
//         data: { status: "PARSED", slideCount: slides.length },
//       }),
//     ]);

//         await autoGenerate(documentId, doc.userId);
//   } catch (err) {
//     await prisma.document
//       .updateMany({ where: { id: documentId }, data: { status: "FAILED", errorMessage: toUserMessage(err) } })
//       .catch(() => {});
//   }
// }

// // ---------- crash recovery (called once at server start) ----------
// export async function recoverDocuments() {
//       await prisma.document.updateMany({ where: { status: "GENERATING" }, data: { status: "PARSED" } });
//   await prisma.document.updateMany({ where: { status: "PARSING" }, data: { status: "UPLOADED" } });
//   const stuck = await prisma.document.findMany({
//     where: { status: "UPLOADED" },
//     select: { id: true },
//     orderBy: { createdAt: "asc" },
//   });
//   stuck.forEach((d) => enqueueDocument(d.id));
//   if (stuck.length) console.log(`♻️  Re-queued ${stuck.length} document(s)`);
// }
// export function enqueueGeneration(documentId) {
//   pending.push(() => runGeneration(documentId));
//   next();
// }

// // after parsing: create the quiz automatically if AI is set up and the user has quota left.
// // otherwise the document stays PARSED and the user taps "Create quiz" later.
// async function autoGenerate(documentId, userId) {
//   try {
//     if (!isAiConfigured()) return;
//     const { remaining } = await getQuota(userId);
//     if (remaining <= 0) return;

//     const claimed = await prisma.document.updateMany({
//       where: { id: documentId, status: "PARSED" },
//       data: { status: "GENERATING", errorMessage: null },
//     });
//     if (claimed.count === 1) await runGeneration(documentId);
//   } catch (err) {
//     console.error("Auto-generation error:", err);
//   }
// }
import path from "path";
import { prisma } from "../config/prisma.js";
import { UPLOAD_DIR } from "../config/multer.js";
import { parseFile } from "../services/parser.service.js";
import { runGeneration } from "../services/generation.service.js";
import { getQuota } from "../services/quota.service.js";
import { isAiConfigured } from "../config/ai.js";
import { ParseError } from "../utils/ParseError.js";
import { toUserMessage } from "../utils/toUserMessage.js";

const MAX_PAGES = 300;
const MIN_TEXT_CHARS = 50;
const MAX_CONCURRENT = 2;

// ---------- tiny in-memory queue ----------
let running = 0;
const pending = [];

function next() {
  while (running < MAX_CONCURRENT && pending.length > 0) {
    const task = pending.shift();
    running++;
    task()
      .catch((err) => console.error("Job error:", err))
      .finally(() => {
        running--;
        next();
      });
  }
}

export function enqueueDocument(documentId) {
  pending.push(() => processDocument(documentId));
  next();
}

export function enqueueGeneration(documentId) {
  pending.push(() => runGeneration(documentId));
  next();
}

// ---------- auto-generation after parsing ----------
// If AI is set up and the user has quota left, create the quiz automatically.
// Otherwise the document stays PARSED and the user taps "Create quiz" later.
async function autoGenerate(documentId, userId) {
  try {
    if (!isAiConfigured()) return;
    const { remaining } = await getQuota(userId);
    if (remaining <= 0) return;

    const claimed = await prisma.document.updateMany({
      where: { id: documentId, status: "PARSED" },
      data: { status: "GENERATING", errorMessage: null },
    });
    if (claimed.count === 1) await runGeneration(documentId);
  } catch (err) {
    console.error("Auto-generation error:", err);
  }
}

// ---------- the parsing job ----------
export async function processDocument(documentId) {
  // claim it: only one worker can move UPLOADED/FAILED -> PARSING
  const claimed = await prisma.document.updateMany({
    where: { id: documentId, status: { in: ["UPLOADED", "FAILED"] } },
    data: { status: "PARSING", errorMessage: null },
  });
  if (claimed.count === 0) return;

  let userId;
  try {
    const doc = await prisma.document.findUnique({ where: { id: documentId } });
    if (!doc) return;
    userId = doc.userId;

    const ext = path.extname(doc.fileUrl).toLowerCase();
    const slides = await parseFile(path.join(UPLOAD_DIR, doc.fileUrl), ext);

    if (slides.length > MAX_PAGES) {
      throw new ParseError(`This file has ${slides.length} pages. The maximum is ${MAX_PAGES}.`);
    }

    const chunks = slides.filter((s) => s.text.length > 0);
    const totalChars = chunks.reduce((n, c) => n + c.text.length, 0);
    if (totalChars < MIN_TEXT_CHARS) {
      throw new ParseError(
        "No readable text was found. Scanned or image-only files are not supported yet."
      );
    }

    await prisma.$transaction([
      prisma.documentChunk.deleteMany({ where: { documentId } }),
      prisma.documentChunk.createMany({
        data: chunks.map((c) => ({ documentId, slideNumber: c.slideNumber, text: c.text })),
      }),
      prisma.document.update({
        where: { id: documentId },
        data: { status: "PARSED", slideCount: slides.length },
      }),
    ]);
  } catch (err) {
    await prisma.document
      .updateMany({ where: { id: documentId }, data: { status: "FAILED", errorMessage: toUserMessage(err) } })
      .catch(() => {});
    return;
  }

  // parsing succeeded: try to create the quiz (errors here never mark the parse as failed)
  if (userId) await autoGenerate(documentId, userId);
}

// ---------- crash recovery (called once at server start) ----------
export async function recoverDocuments() {
  await prisma.document.updateMany({ where: { status: "GENERATING" }, data: { status: "PARSED" } });
  await prisma.document.updateMany({ where: { status: "PARSING" }, data: { status: "UPLOADED" } });

  const stuck = await prisma.document.findMany({
    where: { status: "UPLOADED" },
    select: { id: true },
    orderBy: { createdAt: "asc" },
  });
  stuck.forEach((d) => enqueueDocument(d.id));
  if (stuck.length) console.log(`♻️  Re-queued ${stuck.length} document(s)`);
}