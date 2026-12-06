import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

async function ownedDocument(userId, documentId) {
  const doc = await prisma.document.findFirst({
    where: { id: documentId, userId },
    select: { id: true, title: true },
  });
  if (!doc) throw new ApiError(404, "Document not found");
  return doc;
}

export async function getDeck(userId, documentId) {
  const doc = await ownedDocument(userId, documentId);

  const cards = await prisma.flashcard.findMany({
    where: { documentId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }], // stable order
    include: { progress: { where: { userId }, select: { known: true } } },
  });

  const mapped = cards.map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    known: c.progress[0]?.known ?? false,
  }));

  return {
    documentId,
    title: doc.title,
    total: mapped.length,
    known: mapped.filter((c) => c.known).length,
    cards: mapped,
  };
}

export async function setProgress(userId, flashcardId, known) {
  // the card must belong to one of the user's documents
  const card = await prisma.flashcard.findFirst({
    where: { id: flashcardId, document: { userId } },
    select: { id: true },
  });
  if (!card) throw new ApiError(404, "Flashcard not found");

  const row = await prisma.flashcardProgress.upsert({
    where: { userId_flashcardId: { userId, flashcardId } },
    create: { userId, flashcardId, known },
    update: { known, reviewedAt: new Date() },
  });

  return { flashcardId, known: row.known };
}

export async function resetDeck(userId, documentId) {
  await ownedDocument(userId, documentId);
  await prisma.flashcardProgress.deleteMany({
    where: { userId, flashcard: { documentId } },
  });
}