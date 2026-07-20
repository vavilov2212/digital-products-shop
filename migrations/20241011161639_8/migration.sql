-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "productId" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE INDEX "Product_productId_idx" ON "Product"("productId");
