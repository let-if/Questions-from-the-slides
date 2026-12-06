import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfQuotaDay(now = Date.now()) {
  const offset = env.ai.quotaTzOffsetHours * 60 * 60 * 1000;
  return new Date(Math.floor((now + offset) / DAY_MS) * DAY_MS - offset);
}

export async function getQuota(userId) {
  const since = startOfQuotaDay();
  const used = await prisma.aiUsage.count({ where: { userId, createdAt: { gte: since } } });
  const limit = env.ai.dailyLimit;
  return {
    limit,
    used,
    remaining: Math.max(limit - used, 0),
    resetsAt: new Date(since.getTime() + DAY_MS),
  };
}

export const reserveUsage = (userId, documentId) =>
  prisma.aiUsage.create({ data: { userId, documentId } });

export const finishUsage = (id, calls) =>
  prisma.aiUsage.update({ where: { id }, data: { calls } }).catch(() => {});

// failed generations don't count against the user
export const releaseUsage = (id) => prisma.aiUsage.delete({ where: { id } }).catch(() => {});