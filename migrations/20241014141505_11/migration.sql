-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "categoryId" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE INDEX "Category_categoryId_idx" ON "Category"("categoryId");
