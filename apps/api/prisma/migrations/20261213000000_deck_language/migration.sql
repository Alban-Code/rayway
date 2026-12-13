-- AlterTable
ALTER TABLE "Deck" ADD COLUMN     "languageCode" TEXT;

-- Les decks existants prennent la langue de leur Leader.
UPDATE "Deck" SET "languageCode" = "leaderLanguageCode";

ALTER TABLE "Deck" ALTER COLUMN "languageCode" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Deck" ADD CONSTRAINT "Deck_languageCode_fkey" FOREIGN KEY ("languageCode") REFERENCES "Language"("code") ON DELETE RESTRICT ON UPDATE CASCADE;
