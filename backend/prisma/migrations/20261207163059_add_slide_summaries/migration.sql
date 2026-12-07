-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "takeaways" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "DocumentChunk" ADD COLUMN     "points" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "title" TEXT;
