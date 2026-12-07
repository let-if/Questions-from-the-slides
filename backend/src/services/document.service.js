// import fs from "fs/promises";
// import path from "path";
// import { prisma } from "../config/prisma.js";
// import { UPLOAD_DIR } from "../config/multer.js";
// import { ApiError } from "../utils/ApiError.js";
// import { isAiConfigured } from "../config/ai.js";
// import { getQuota } from "./quota.service.js";
// const MIME_BY_EXT = {
//   ".pdf": "application/pdf",
//   ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
// };

// const safeUnlink = (filePath) => fs.unlink(filePath).catch(() => {});

// // PDF starts with "%PDF", PPTX is a zip so it starts with "PK"
// async function hasValidSignature(filePath, ext) {
//   const handle = await fs.open(filePath, "r");
//   try {
//     const buf = Buffer.alloc(4);
//     await handle.read(buf, 0, 4, 0);
//     if (ext === ".pdf") return buf.toString("latin1").startsWith("%PDF");
//     if (ext === ".pptx") return buf[0] === 0x50 && buf[1] === 0x4b;
//     return false;
//   } finally {
//     await handle.close();
//   }
// }

// const toPublic = (d) => ({
//   id: d.id,
//   title: d.title,
//   originalName: d.originalName,
//   mimeType: d.mimeType,
//   fileSize: d.fileSize,
//   language: d.language,
//   status: d.status,
//   errorMessage: d.errorMessage,
//   summary: d.summary,
//   createdAt: d.createdAt,
//     slideCount: d.slideCount,
//   counts: d._count ? { quizzes: d._count.quizzes, flashcards: d._count.flashcards } : undefined,
// });

// const withCounts = { _count: { select: { quizzes: true, flashcards: true } } };

// export async function createDocument(userId, file, { title, language }) {
//   const ext = path.extname(file.originalname).toLowerCase();

//   if (!(await hasValidSignature(file.path, ext))) {
//     await safeUnlink(file.path);
//     throw new ApiError(400, "This file looks corrupted or is not a real PDF/PPTX file.");
//   }

//   try {
//     const doc = await prisma.document.create({
//       data: {
//         userId,
//         title: title || path.basename(file.originalname, ext),
//         originalName: file.originalname,
//         fileUrl: file.filename, // storage key, not a public URL
//         mimeType: MIME_BY_EXT[ext],
//         fileSize: file.size,
//         language: language ?? "EN",
//       },
//     });
//     return toPublic(doc);
//   } catch (err) {
//     await safeUnlink(file.path); // don't leave orphan files if the DB insert fails
//     throw err;
//   }
// }

// export async function listDocuments(userId, { page = 1, limit = 50 }) {
//   const take = Math.min(Math.max(Number(limit) || 50, 1), 100);
//   const currentPage = Math.max(Number(page) || 1, 1);

//   const [items, total] = await Promise.all([
//     prisma.document.findMany({
//       where: { userId },
//       orderBy: { createdAt: "desc" },
//       skip: (currentPage - 1) * take,
//       take,
//       include: withCounts,
//     }),
//     prisma.document.count({ where: { userId } }),
//   ]);

//   return { items: items.map(toPublic), total, page: currentPage, limit: take };
// }

// // export async function getDocument(userId, id) {
// //   const doc = await prisma.document.findFirst({ where: { id, userId }, include: withCounts });
// //   if (!doc) throw new ApiError(404, "Document not found");
// //   return toPublic(doc);
// // }
// export async function getDocument(userId, id) {
//   const doc = await prisma.document.findFirst({ where: { id, userId }, include: withCounts });
//   if (!doc) throw new ApiError(404, "Document not found");

//   const questions = await prisma.question.count({ where: { quiz: { documentId: id } } });
//   const pub = toPublic(doc);
//   return { ...pub, counts: { ...(pub.counts ?? { quizzes: 0, flashcards: 0 }), questions } };
// }
// export async function deleteDocument(userId, id) {
//   const doc = await prisma.document.findFirst({ where: { id, userId } });
//   if (!doc) throw new ApiError(404, "Document not found");

//   await prisma.document.delete({ where: { id } }); // cascades to chunks, quizzes, flashcards
//   await safeUnlink(path.join(UPLOAD_DIR, doc.fileUrl));
// }
// export async function getDocumentChunks(userId, id) {
//   const doc = await prisma.document.findFirst({ where: { id, userId }, select: { id: true } });
//   if (!doc) throw new ApiError(404, "Document not found");

//   const items = await prisma.documentChunk.findMany({
//     where: { documentId: id },
//     orderBy: { slideNumber: "asc" },
//     select: { slideNumber: true, text: true },
//   });
//   return { items };
// }

// export async function retryDocument(userId, id) {
//   const res = await prisma.document.updateMany({
//     where: { id, userId, status: "FAILED" },
//     data: { status: "UPLOADED", errorMessage: null },
//   });

//   if (res.count === 0) {
//     const exists = await prisma.document.findFirst({ where: { id, userId }, select: { id: true } });
//     if (!exists) throw new ApiError(404, "Document not found");
//     throw new ApiError(409, "Only failed documents can be retried");
//   }
//   return getDocument(userId, id);
// }
// export async function startGeneration(userId, id) {
//   if (!isAiConfigured()) {
//     throw new ApiError(503, "AI is not available right now. Please try again later.");
//   }
//   const doc = await prisma.document.findFirst({ where: { id, userId }, select: { status: true } });
//   if (!doc) throw new ApiError(404, "Document not found");
//   if (doc.status !== "PARSED") throw new ApiError(409, "This document is not ready for quiz creation");

//   const quota = await getQuota(userId);
//   if (quota.remaining <= 0) {
//     throw new ApiError(429, `Daily limit reached (${quota.limit} per day). Please try again tomorrow.`);
//   }

//   const claimed = await prisma.document.updateMany({
//     where: { id, userId, status: "PARSED" },
//     data: { status: "GENERATING", errorMessage: null },
//   });
//   if (claimed.count === 0) throw new ApiError(409, "This document is already being processed");

//   return getDocument(userId, id);
// }

// export const getUserQuota = (userId) => getQuota(userId);
import fs from "fs/promises";
import path from "path";
import { prisma } from "../config/prisma.js";
import { UPLOAD_DIR } from "../config/multer.js";
import { isAiConfigured } from "../config/ai.js";
import { getQuota } from "./quota.service.js";
import { ApiError } from "../utils/ApiError.js";

const MIME_BY_EXT = {
  ".pdf": "application/pdf",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

const safeUnlink = (filePath) => fs.unlink(filePath).catch(() => {});

// PDF starts with "%PDF", PPTX is a zip so it starts with "PK"
async function hasValidSignature(filePath, ext) {
  const handle = await fs.open(filePath, "r");
  try {
    const buf = Buffer.alloc(4);
    await handle.read(buf, 0, 4, 0);
    if (ext === ".pdf") return buf.toString("latin1").startsWith("%PDF");
    if (ext === ".pptx") return buf[0] === 0x50 && buf[1] === 0x4b;
    return false;
  } finally {
    await handle.close();
  }
}

const toPublic = (d) => ({
  id: d.id,
  title: d.title,
  originalName: d.originalName,
  mimeType: d.mimeType,
  fileSize: d.fileSize,
  language: d.language,
  status: d.status,
  errorMessage: d.errorMessage,
  summary: d.summary,
    slideCount: d.slideCount,
  takeaways: d.takeaways,
  createdAt: d.createdAt,
    
  counts: d._count ? { quizzes: d._count.quizzes, flashcards: d._count.flashcards } : undefined,
});

const withCounts = { _count: { select: { quizzes: true, flashcards: true } } };

export async function createDocument(userId, file, { title, language }) {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!(await hasValidSignature(file.path, ext))) {
    await safeUnlink(file.path);
    throw new ApiError(400, "This file looks corrupted or is not a real PDF/PPTX file.");
  }

  try {
    const doc = await prisma.document.create({
      data: {
        userId,
        title: title || path.basename(file.originalname, ext),
        originalName: file.originalname,
        fileUrl: file.filename, // storage key, not a public URL
        mimeType: MIME_BY_EXT[ext],
        fileSize: file.size,
        language: language ?? "EN",
      },
    });
    return toPublic(doc);
  } catch (err) {
    await safeUnlink(file.path); // don't leave orphan files if the DB insert fails
    throw err;
  }
}

export async function listDocuments(userId, { page = 1, limit = 50 }) {
  const take = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const currentPage = Math.max(Number(page) || 1, 1);

  const [items, total] = await Promise.all([
    prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * take,
      take,
      include: withCounts,
    }),
    prisma.document.count({ where: { userId } }),
  ]);

  return { items: items.map(toPublic), total, page: currentPage, limit: take };
}

export async function getDocument(userId, id) {
  const doc = await prisma.document.findFirst({ where: { id, userId }, include: withCounts });
  if (!doc) throw new ApiError(404, "Document not found");

  const questions = await prisma.question.count({ where: { quiz: { documentId: id } } });
  const pub = toPublic(doc);
  return { ...pub, counts: { ...(pub.counts ?? { quizzes: 0, flashcards: 0 }), questions } };
}

export async function getDocumentChunks(userId, id) {
  const doc = await prisma.document.findFirst({ where: { id, userId }, select: { id: true } });
  if (!doc) throw new ApiError(404, "Document not found");

  const items = await prisma.documentChunk.findMany({
    where: { documentId: id },
    orderBy: { slideNumber: "asc" },
    // select: { slideNumber: true, text: true },
        select: { slideNumber: true, text: true, title: true, points: true },
  });
  return { items };
}

export async function retryDocument(userId, id) {
  const res = await prisma.document.updateMany({
    where: { id, userId, status: "FAILED" },
    data: { status: "UPLOADED", errorMessage: null },
  });

  if (res.count === 0) {
    const exists = await prisma.document.findFirst({ where: { id, userId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Document not found");
    throw new ApiError(409, "Only failed documents can be retried");
  }
  return getDocument(userId, id);
}

export async function startGeneration(userId, id) {
  if (!isAiConfigured()) {
    throw new ApiError(503, "AI is not available right now. Please try again later.");
  }
  const doc = await prisma.document.findFirst({ where: { id, userId }, select: { status: true } });
  if (!doc) throw new ApiError(404, "Document not found");
  if (doc.status !== "PARSED") throw new ApiError(409, "This document is not ready for quiz creation");

  const quota = await getQuota(userId);
  if (quota.remaining <= 0) {
    throw new ApiError(429, `Daily limit reached (${quota.limit} per day). Please try again tomorrow.`);
  }

  const claimed = await prisma.document.updateMany({
    where: { id, userId, status: "PARSED" },
    data: { status: "GENERATING", errorMessage: null },
  });
  if (claimed.count === 0) throw new ApiError(409, "This document is already being processed");

  return getDocument(userId, id);
}

export const getUserQuota = (userId) => getQuota(userId);

export async function deleteDocument(userId, id) {
  const doc = await prisma.document.findFirst({ where: { id, userId } });
  if (!doc) throw new ApiError(404, "Document not found");

  await prisma.document.delete({ where: { id } }); // cascades to chunks, quizzes, flashcards
  await safeUnlink(path.join(UPLOAD_DIR, doc.fileUrl));
}