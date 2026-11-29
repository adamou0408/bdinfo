// 名單的跟進與保存規則。隱私頁（src/app/privacy/page.tsx）和
// 給地政士的個資告知（docs/outreach/land/privacy-notice.md）都照這裡寫，改這裡要一起改那兩份。
// 這個檔案不 import prisma，方便單元測試。

/** 從最後一次往來（沒有往來就從取得日）起算，超過這個年數就刪除。 */
export const LEAD_RETENTION_YEARS = 2;

/** 已接觸的名單超過這麼多天沒有往來，就算「需要跟進」。 */
export const FOLLOW_UP_DAYS = 7;

const CLOSED_STAGES = ["closed_won", "closed_lost"] as const;

export function addYears(date: Date, years: number): Date {
  const d = new Date(date);
  d.setFullYear(d.getFullYear() + years);
  return d;
}

/** 這筆名單在什麼時候到期（給 expiresAt 欄位用）。 */
export function leadExpiryDate(lastActivity: Date): Date {
  return addYears(lastActivity, LEAD_RETENTION_YEARS);
}

/**
 * 需要跟進 = 有接觸過（lastInteractionAt 有值）、還沒結案、而且最後一次往來超過 N 天。
 * 從沒接觸過的名單（lastInteractionAt 為 null）不算：那是「還沒開始」，不是「忘了跟進」。
 */
export function followUpWhere(now: Date = new Date(), days = FOLLOW_UP_DAYS) {
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);
  return {
    pipelineStage: { notIn: [...CLOSED_STAGES] },
    lastInteractionAt: { not: null, lt: cutoff },
  };
}

/** 同一條規則的記憶體版本（測試與畫面用）。 */
export function needsFollowUp(
  lead: { pipelineStage: string; lastInteractionAt: Date | null },
  now: Date = new Date(),
  days = FOLLOW_UP_DAYS,
): boolean {
  if ((CLOSED_STAGES as readonly string[]).includes(lead.pipelineStage)) return false;
  if (!lead.lastInteractionAt) return false;
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);
  return lead.lastInteractionAt < cutoff;
}

/**
 * 過期 = 最後一次往來超過保存年限；從沒往來過的，從取得日（createdAt）起算。
 * 成交客戶（closed_won）是契約關係，不在這條規則內。
 */
export function expiredLeadWhere(now: Date = new Date()) {
  const cutoff = addYears(now, -LEAD_RETENTION_YEARS);
  return {
    pipelineStage: { not: "closed_won" as const },
    OR: [
      { lastInteractionAt: { lt: cutoff } },
      { lastInteractionAt: null, createdAt: { lt: cutoff } },
    ],
  };
}

export function isExpired(
  lead: { pipelineStage: string; lastInteractionAt: Date | null; createdAt: Date },
  now: Date = new Date(),
): boolean {
  if (lead.pipelineStage === "closed_won") return false;
  const cutoff = addYears(now, -LEAD_RETENTION_YEARS);
  return (lead.lastInteractionAt ?? lead.createdAt) < cutoff;
}

/** 最小的資料庫介面，讓清除邏輯可以不接資料庫測試。 */
export interface LeadPurgeDb {
  lead: {
    deleteMany(args: { where: Record<string, unknown> }): Promise<{ count: number }>;
  };
}

/** 刪除過期名單與提出刪除申請的名單（互動紀錄由資料庫 onDelete: Cascade 一起刪）。 */
export async function purgeLeads(db: LeadPurgeDb, now: Date = new Date()) {
  const expired = await db.lead.deleteMany({ where: expiredLeadWhere(now) });
  const requested = await db.lead.deleteMany({ where: { dataDeletionRequested: true } });
  return { expired: expired.count, requested: requested.count };
}
