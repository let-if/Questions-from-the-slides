import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

const MAX_ITEMS = 300;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const toPublic = (i) => ({
  id: i.id,
  title: i.title,
  note: i.note,
  date: i.date,
  time: i.time,
  remindBefore: i.remindBefore,
  createdAt: i.createdAt,
});

export async function listItems(userId, { from, to }) {
  if ((from && !DATE_RE.test(from)) || (to && !DATE_RE.test(to))) {
    throw new ApiError(400, "from and to must look like 2026-12-05");
  }

  // "YYYY-MM-DD" strings sort correctly, so plain string comparison works
  const date = {};
  if (from) date.gte = from;
  if (to) date.lte = to;

  const items = await prisma.scheduleItem.findMany({
    where: { userId, ...(from || to ? { date } : {}) },
    orderBy: [{ date: "asc" }, { time: "asc" }],
    take: 500,
  });
  return { items: items.map(toPublic) };
}

export async function createItem(userId, data) {
  const count = await prisma.scheduleItem.count({ where: { userId } });
  if (count >= MAX_ITEMS) {
    throw new ApiError(409, `You can keep up to ${MAX_ITEMS} schedule items. Delete old ones first.`);
  }
  const item = await prisma.scheduleItem.create({ data: { userId, ...data } });
  return toPublic(item);
}

export async function updateItem(userId, id, data) {
  const res = await prisma.scheduleItem.updateMany({ where: { id, userId }, data });
  if (res.count === 0) throw new ApiError(404, "Schedule item not found");
  const item = await prisma.scheduleItem.findFirst({ where: { id, userId } });
  return toPublic(item);
}

export async function deleteItem(userId, id) {
  const res = await prisma.scheduleItem.deleteMany({ where: { id, userId } });
  if (res.count === 0) throw new ApiError(404, "Schedule item not found");
}