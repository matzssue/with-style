-- AlterTable
ALTER TABLE "User" ALTER COLUMN "emailVerified" DROP DEFAULT;

-- CreateTable
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "RateLimit_resetAt_idx" ON "RateLimit"("resetAt");

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE INDEX "Order_userId_idx" ON "Order"("userId");

-- CreateIndex
CREATE INDEX "ProductInOrder_orderId_idx" ON "ProductInOrder"("orderId");

-- CreateIndex
CREATE INDEX "ProductInOrder_productId_idx" ON "ProductInOrder"("productId");

