-- 第一方流量統計與詢問來源歸因（docs/handoff/owned-traffic.md）

-- AlterTable
ALTER TABLE "inquiries" ADD COLUMN "landing_path" TEXT,
ADD COLUMN "referrer_host" TEXT,
ADD COLUMN "utm_source" TEXT,
ADD COLUMN "utm_campaign" TEXT,
ADD COLUMN "note_slug" TEXT;

-- CreateTable
CREATE TABLE "page_views" (
    "id" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "referrer_host" TEXT,
    "utm_source" TEXT,
    "utm_campaign" TEXT,
    "device" TEXT NOT NULL,
    "visitor_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "page_views_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "traffic_salts" (
    "day" TEXT NOT NULL,
    "salt" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "traffic_salts_pkey" PRIMARY KEY ("day")
);

-- CreateIndex
CREATE INDEX "page_views_day_idx" ON "page_views"("day");

-- CreateIndex
CREATE INDEX "page_views_day_path_idx" ON "page_views"("day", "path");
