-- 公司共用層：其他網站的流量與詢問送到 biz（docs/handoff/shared-intake.md）。只新增欄位與索引。

-- AlterTable
ALTER TABLE "page_views" ADD COLUMN "site" TEXT NOT NULL DEFAULT 'biz.aixmoment.com';

-- AlterTable
ALTER TABLE "inquiries" ADD COLUMN "source_site" TEXT NOT NULL DEFAULT 'biz.aixmoment.com';

-- CreateIndex
CREATE INDEX "page_views_day_site_idx" ON "page_views"("day", "site");
