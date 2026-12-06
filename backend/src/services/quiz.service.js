import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

const questionsInclude = {
  questions: {
    orderBy: { order: "asc" },
    include: { options: { orderBy: { id: "asc" } } }, // stable option order
  },
};

// builds the full review (with correct answers) for one attempt
function buildReview(questions, selectedByQuestion) {
  return questions.map((q) => {
    const correct = q.options.find((o) => o.isCorrect);
    const selectedOptionId = selectedByQuestion.get(q.id) ?? null;
    return {
      questionId: q.id,
      text: q.text,
      slideNumber: q.slideNumber,
      explanation: q.explanation,
      selectedOptionId,
      correctOptionId: correct?.id ?? null,
      isCorrect: !!correct && selectedOptionId === correct.id,
      options: q.options.map((o) => ({ id: o.id, text: o.text, isCorrect: o.isCorrect })),
    };
  });
}

// ---------- quiz of a document (latest one) ----------
export async function getQuizForDocument(userId, documentId) {
  const doc = await prisma.document.findFirst({ where: { id: documentId, userId }, select: { id: true } });
  if (!doc) throw new ApiError(404, "Document not found");

  const quiz = await prisma.quiz.findFirst({
    where: { documentId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { questions: true } } },
  });
  if (!quiz) return null;

  const stats = await prisma.attempt.aggregate({
    where: { quizId: quiz.id, userId },
    _count: { _all: true },
    _max: { score: true },
  });

  return {
    id: quiz.id,
    title: quiz.title,
    questionCount: quiz._count.questions,
    attemptCount: stats._count._all,
    bestScore: stats._max.score,
  };
}

// ---------- questions WITHOUT answers ----------
export async function getQuiz(userId, quizId) {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, document: { userId } },
    include: questionsInclude,
  });
  if (!quiz) throw new ApiError(404, "Quiz not found");

  return {
    id: quiz.id,
    title: quiz.title,
    documentId: quiz.documentId,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      text: q.text,
      type: q.type,
      slideNumber: q.slideNumber,
      options: q.options.map((o) => ({ id: o.id, text: o.text })), // no isCorrect here
    })),
  };
}

// ---------- submit + grade ----------
export async function submitAttempt(userId, quizId, answers) {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, document: { userId } },
    include: questionsInclude,
  });
  if (!quiz) throw new ApiError(404, "Quiz not found");
  if (quiz.questions.length === 0) throw new ApiError(409, "This quiz has no questions");

  const picked = new Map();
  for (const a of answers) {
    if (!picked.has(a.questionId)) picked.set(a.questionId, a.optionId ?? null);
  }

  // an option only counts if it really belongs to that question
  const selected = new Map();
  for (const q of quiz.questions) {
    const optionId = picked.get(q.id);
    selected.set(q.id, optionId && q.options.some((o) => o.id === optionId) ? optionId : null);
  }

  const review = buildReview(quiz.questions, selected);
  const score = review.filter((r) => r.isCorrect).length;

  const attempt = await prisma.attempt.create({
    data: {
      userId,
      quizId,
      score,
      totalQuestions: quiz.questions.length,
      answers: {
        create: review.map((r) => ({
          questionId: r.questionId,
          selectedOptionId: r.selectedOptionId,
          isCorrect: r.isCorrect,
        })),
      },
    },
  });

  return {
    id: attempt.id,
    quizId,
    documentId: quiz.documentId,
    score,
    totalQuestions: quiz.questions.length,
    createdAt: attempt.createdAt,
    review,
  };
}

// ---------- saved attempt (result + review) ----------
export async function getAttempt(userId, attemptId) {
  const attempt = await prisma.attempt.findFirst({
    where: { id: attemptId, userId },
    include: { answers: true, quiz: { include: questionsInclude } },
  });
  if (!attempt) throw new ApiError(404, "Attempt not found");

  const selected = new Map(attempt.answers.map((a) => [a.questionId, a.selectedOptionId]));

  return {
    id: attempt.id,
    quizId: attempt.quizId,
    documentId: attempt.quiz.documentId,
    score: attempt.score,
    totalQuestions: attempt.totalQuestions,
    createdAt: attempt.createdAt,
    review: buildReview(attempt.quiz.questions, selected),
  };
}

// ---------- history (used by the Progress module later) ----------
export async function listAttempts(userId, quizId) {
  return prisma.attempt.findMany({
    where: { quizId, userId },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, score: true, totalQuestions: true, createdAt: true },
  });
}