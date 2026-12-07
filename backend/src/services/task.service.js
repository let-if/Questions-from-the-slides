import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

const MAX_TASKS = 500;

const toPublic = (t) => ({
  id: t.id,
  type: t.type,
  title: t.title,
  course: t.course,
  note: t.note,
  dueDate: t.dueDate,
  dueTime: t.dueTime,
  remindBefore: t.remindBefore,
  completedAt: t.completedAt,
  createdAt: t.createdAt,
});

export async function listTasks(userId) {
  const items = await prisma.academicTask.findMany({
    where: { userId },
    orderBy: [{ dueDate: "asc" }, { dueTime: "asc" }],
    take: MAX_TASKS,
  });
  return { items: items.map(toPublic) };
}

export async function createTask(userId, data) {
  const count = await prisma.academicTask.count({ where: { userId } });
  if (count >= MAX_TASKS) throw new ApiError(409, `You can keep up to ${MAX_TASKS} deadlines. Delete old ones first.`);
  const task = await prisma.academicTask.create({ data: { userId, ...data } });
  return toPublic(task);
}

export async function updateTask(userId, id, data) {
  const res = await prisma.academicTask.updateMany({ where: { id, userId }, data });
  if (res.count === 0) throw new ApiError(404, "Deadline not found");
  const task = await prisma.academicTask.findFirst({ where: { id, userId } });
  return toPublic(task);
}

export async function setCompleted(userId, id, completed) {
  const res = await prisma.academicTask.updateMany({
    where: { id, userId },
    data: { completedAt: completed ? new Date() : null },
  });
  if (res.count === 0) throw new ApiError(404, "Deadline not found");
  const task = await prisma.academicTask.findFirst({ where: { id, userId } });
  return toPublic(task);
}

export async function deleteTask(userId, id) {
  const res = await prisma.academicTask.deleteMany({ where: { id, userId } });
  if (res.count === 0) throw new ApiError(404, "Deadline not found");
}