-- AlterTable
ALTER TABLE "Card" ADD COLUMN     "block" INTEGER,
ADD COLUMN     "eligibleBlock" INTEGER;

-- AlterTable
ALTER TABLE "CardVariantImage" ADD COLUMN     "block" INTEGER;

-- CreateTable
CREATE TABLE "CardBanPair" (
    "cardAId" TEXT NOT NULL,
    "cardBId" TEXT NOT NULL,

    CONSTRAINT "CardBanPair_pkey" PRIMARY KEY ("cardAId","cardBId")
);

-- CreateIndex
CREATE INDEX "CardBanPair_cardBId_idx" ON "CardBanPair"("cardBId");

-- CreateIndex
CREATE INDEX "Card_block_idx" ON "Card"("block");

-- AddForeignKey
ALTER TABLE "CardBanPair" ADD CONSTRAINT "CardBanPair_cardAId_fkey" FOREIGN KEY ("cardAId") REFERENCES "Card"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardBanPair" ADD CONSTRAINT "CardBanPair_cardBId_fkey" FOREIGN KEY ("cardBId") REFERENCES "Card"("id") ON DELETE CASCADE ON UPDATE CASCADE;
