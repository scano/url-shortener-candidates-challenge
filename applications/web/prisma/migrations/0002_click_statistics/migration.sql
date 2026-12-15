ALTER TABLE "ShortLink" ADD COLUMN "clicks" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ShortLink" ADD COLUMN "lastClickedAt" DATETIME;
CREATE INDEX "ShortLink_createdAt_code_idx" ON "ShortLink"("createdAt", "code");
