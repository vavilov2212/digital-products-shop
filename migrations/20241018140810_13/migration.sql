/*
  Warnings:

  - A unique constraint covering the columns `[productId]` on the table `Product` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Product_productId_idx";

-- CreateIndex
CREATE UNIQUE INDEX "Product_productId_key" ON "Product"("productId");
