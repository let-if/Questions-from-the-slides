import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

const MAX_SEMESTERS = 20;
const include = { courses: { orderBy: { position: "asc" } } };

const toPublic = (s) => ({
  id: s.id,
  name: s.name,
  sortOrder: s.sortOrder,
  createdAt: s.createdAt,
  courses: s.courses.map((c) => ({ id: c.id, name: c.name, credits: c.credits, grade: c.grade })),
});

export async function listSemesters(userId) {
  const items = await prisma.gpaSemester.findMany({
    where: { userId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include,
  });
  return { items: items.map(toPublic) };
}

export async function createSemester(userId, { name, courses }) {
  const count = await prisma.gpaSemester.count({ where: { userId } });
  if (count >= MAX_SEMESTERS) throw new ApiError(409, `You can track up to ${MAX_SEMESTERS} semesters.`);

  const last = await prisma.gpaSemester.findFirst({
    where: { userId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  const semester = await prisma.gpaSemester.create({
    data: {
      userId,
      name,
      sortOrder: (last?.sortOrder ?? -1) + 1,
      courses: { create: courses.map((c, i) => ({ name: c.name, credits: c.credits, grade: c.grade, position: i })) },
    },
    include,
  });
  return toPublic(semester);
}

export async function updateSemester(userId, id, { name, courses }) {
  const existing = await prisma.gpaSemester.findFirst({ where: { id, userId }, select: { id: true } });
  if (!existing) throw new ApiError(404, "Semester not found");

  // replace all courses atomically
  await prisma.$transaction([
    prisma.gpaCourse.deleteMany({ where: { semesterId: id } }),
    prisma.gpaCourse.createMany({
      data: courses.map((c, i) => ({ semesterId: id, name: c.name, credits: c.credits, grade: c.grade, position: i })),
    }),
    prisma.gpaSemester.update({ where: { id }, data: { name } }),
  ]);

  const semester = await prisma.gpaSemester.findFirst({ where: { id, userId }, include });
  return toPublic(semester);
}

export async function deleteSemester(userId, id) {
  const res = await prisma.gpaSemester.deleteMany({ where: { id, userId } }); // courses cascade
  if (res.count === 0) throw new ApiError(404, "Semester not found");
}