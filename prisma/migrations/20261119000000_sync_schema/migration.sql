-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('unpaid', 'pending', 'paid');

-- AlterEnum
BEGIN;
CREATE TYPE "ProductCategory_new" AS ENUM ('MAN', 'WOMAN', 'SHOES', 'ACCESSORIES');
ALTER TABLE "Product" ALTER COLUMN "category" TYPE "ProductCategory_new" USING ("category"::text::"ProductCategory_new");
ALTER TYPE "ProductCategory" RENAME TO "ProductCategory_old";
ALTER TYPE "ProductCategory_new" RENAME TO "ProductCategory";
DROP TYPE "public"."ProductCategory_old";
COMMIT;

-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'TEST';

-- DropForeignKey
ALTER TABLE "ProductInOrder" DROP CONSTRAINT "ProductInOrder_orderId_fkey";

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "city" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "number" TEXT NOT NULL,
ADD COLUMN     "orderNumber" SERIAL NOT NULL,
ADD COLUMN     "paid" "PaymentStatus" NOT NULL DEFAULT 'unpaid',
ADD COLUMN     "phoneNumber" TEXT NOT NULL,
ADD COLUMN     "shippingName" TEXT NOT NULL,
ADD COLUMN     "street" TEXT NOT NULL,
ADD COLUMN     "totalItems" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "totalPrice" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "zip" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "discountPercentage" DOUBLE PRECISION,
DROP COLUMN "size",
ADD COLUMN     "size" TEXT[];

-- AlterTable
ALTER TABLE "ProductInOrder" ADD COLUMN     "size" TEXT;

-- AlterTable
ALTER TABLE "VerificationToken" ADD COLUMN     "userId" TEXT;

-- AlterTable
ALTER TABLE "_WishlistProducts" ADD CONSTRAINT "_WishlistProducts_AB_pkey" PRIMARY KEY ("A", "B");

-- DropIndex
DROP INDEX "_WishlistProducts_AB_unique";

-- DropEnum
DROP TYPE "Size";

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_token_key" ON "PasswordResetToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_email_token_key" ON "PasswordResetToken"("email", "token");

-- CreateIndex
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");

-- AddForeignKey
ALTER TABLE "ProductInOrder" ADD CONSTRAINT "ProductInOrder_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

