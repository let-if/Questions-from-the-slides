import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";

const HOUR_MS = 60 * 60 * 1000;

// "2026-12-03" in the app's local time (Ethiopia = UTC+3 by default)
const dayKey = (date) =>
  new Date(new Date(date).getTime() + env.ai.quotaTzOffsetHours * HOUR_MS).toISOString().slice(0, 10);

const shiftDay = (key, days) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const percentOf = (score, total) => (total ? Math.round((score / total) * 100) : 0);

function computeStreaks(dayKeys, todayKey) {
  const set = new Set(dayKeys);

  // current streak: counts back from today, or from yesterday if today has no activity yet
  let cursor = set.has(todayKey) ? todayKey : shiftDay(todayKey, -1);
  let current = 0;
  while (set.has(cursor)) {
    current++;
    cursor = shiftDay(cursor, -1);
  }

  // longest streak ever
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const key of [...set].sort()) {
    run = prev && shiftDay(prev, 1) === key ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = key;
  }

  return { current, longest, studiedToday: set.has(todayKey) };
}

export async function getProgress(userId) {
  const [attempts, reviews, cardsTotal, cardsKnown, cardsReviewed, documentsTotal, answers] =
    await Promise.all([
      prisma.attempt.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 1000,
        select: {
          id: true,
          quizId: true,
          score: true,
          totalQuestions: true,
          createdAt: true,
          quiz: { select: { document: { select: { id: true, title: true } } } },
        },
      }),
      prisma.flashcardProgress.findMany({
        where: { userId },
        orderBy: { reviewedAt: "desc" },
        take: 5000,
        select: { reviewedAt: true },
      }),
      prisma.flashcard.count({ where: { document: { userId } } }),
      prisma.flashcardProgress.count({ where: { userId, known: true } }),
      prisma.flashcardProgress.count({ where: { userId } }),
      prisma.document.count({ where: { userId, status: "DONE" } }),
      prisma.attemptAnswer.findMany({
        where: { attempt: { userId } },
        orderBy: { attempt: { createdAt: "desc" } },
        take: 3000,
        select: {
          isCorrect: true,
          question: {
            select: {
              id: true,
              text: true,
              slideNumber: true,
              quiz: { select: { document: { select: { id: true, title: true } } } },
            },
          },
        },
      }),
    ]);

  // ---------- overview ----------
  const sumScore = attempts.reduce((n, a) => n + a.score, 0);
  const sumTotal = attempts.reduce((n, a) => n + a.totalQuestions, 0);
  const overview = {
    attempts: attempts.length,
    accuracy: percentOf(sumScore, sumTotal),
    bestPercent: attempts.reduce((m, a) => Math.max(m, percentOf(a.score, a.totalQuestions)), 0),
    documentsStudied: new Set(attempts.map((a) => a.quiz.document.id)).size,
    documentsTotal,
    cardsKnown,
    cardsReviewed,
    cardsTotal,
  };

  // ---------- activity per day, week chart, streak ----------
  const todayKey = dayKey(new Date());
  const perDay = new Map();
  const bump = (key, field) => {
    const entry = perDay.get(key) ?? { attempts: 0, cards: 0 };
    entry[field]++;
    perDay.set(key, entry);
  };
  attempts.forEach((a) => bump(dayKey(a.createdAt), "attempts"));
  reviews.forEach((r) => bump(dayKey(r.reviewedAt), "cards"));

  const week = Array.from({ length: 7 }, (_, i) => {
    const key = shiftDay(todayKey, i - 6);
    return { date: key, ...(perDay.get(key) ?? { attempts: 0, cards: 0 }) };
  });

  const streak = computeStreaks([...perDay.keys()], todayKey);

  // ---------- recent scores ----------
  const history = attempts.slice(0, 15).map((a) => ({
    id: a.id,
    quizId: a.quizId,
    documentId: a.quiz.document.id,
    documentTitle: a.quiz.document.title,
    score: a.score,
    totalQuestions: a.totalQuestions,
    percent: percentOf(a.score, a.totalQuestions),
    createdAt: a.createdAt,
  }));

  // ---------- weak topics: questions missed most often ----------
  const stats = new Map();
  for (const a of answers) {
    const q = a.question;
    const s = stats.get(q.id) ?? { q, attempts: 0, wrong: 0 };
    s.attempts++;
    if (!a.isCorrect) s.wrong++;
    stats.set(q.id, s);
  }

  const weakTopics = [...stats.values()]
    .filter((s) => s.wrong > 0)
    .sort((a, b) => b.wrong / b.attempts - a.wrong / a.attempts || b.wrong - a.wrong)
    .slice(0, 8)
    .map((s) => ({
      questionId: s.q.id,
      text: s.q.text,
      slideNumber: s.q.slideNumber,
      documentId: s.q.quiz.document.id,
      documentTitle: s.q.quiz.document.title,
      attempts: s.attempts,
      wrong: s.wrong,
      accuracy: Math.round((1 - s.wrong / s.attempts) * 100),
    }));

  return { overview, streak, week, history, weakTopics };
}