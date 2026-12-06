-- AlterEnum
ALTER TYPE "DocumentStatus" ADD VALUE 'PARSED';

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "slideCount" INTEGER;
