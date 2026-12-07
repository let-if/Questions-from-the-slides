-- CreateEnum
CREATE TYPE "TaskType" AS ENUM ('ASSIGNMENT', 'EXAM');

-- CreateTable
CREATE TABLE "GpaSemester" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GpaSemester_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GpaCourse" (
    "id" TEXT NOT NULL,
    "semesterId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "credits" DOUBLE PRECISION NOT NULL,
    "grade" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "GpaCourse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicTask" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "TaskType" NOT NULL DEFAULT 'ASSIGNMENT',
    "title" TEXT NOT NULL,
    "course" TEXT,
    "note" TEXT,
    "dueDate" TEXT NOT NULL,
    "dueTime" TEXT NOT NULL,
    "remindBefore" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTask_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GpaSemester_userId_sortOrder_idx" ON "GpaSemester"("userId", "sortOrder");

-- CreateIndex
CREATE INDEX "GpaCourse_semesterId_idx" ON "GpaCourse"("semesterId");

-- CreateIndex
CREATE INDEX "AcademicTask_userId_dueDate_idx" ON "AcademicTask"("userId", "dueDate");

-- AddForeignKey
ALTER TABLE "GpaSemester" ADD CONSTRAINT "GpaSemester_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GpaCourse" ADD CONSTRAINT "GpaCourse_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "GpaSemester"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTask" ADD CONSTRAINT "AcademicTask_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
