import {
  followUpWhere,
  needsFollowUp,
  expiredLeadWhere,
  isExpired,
  purgeLeads,
  leadExpiryDate,
  LEAD_RETENTION_YEARS,
  FOLLOW_UP_DAYS,
} from "@/lib/lead-rules";

const now = new Date("2026-11-29T00:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000);

describe("需要跟進", () => {
  it("does not count leads that were never contacted", () => {
    expect(needsFollowUp({ pipelineStage: "discovered", lastInteractionAt: null }, now)).toBe(false);
    expect(needsFollowUp({ pipelineStage: "contacted", lastInteractionAt: null }, now)).toBe(false);
  });
  it("counts contacted leads quiet for more than the threshold", () => {
    expect(needsFollowUp({ pipelineStage: "contacted", lastInteractionAt: daysAgo(FOLLOW_UP_DAYS + 1) }, now)).toBe(true);
    expect(needsFollowUp({ pipelineStage: "communicating", lastInteractionAt: daysAgo(2) }, now)).toBe(false);
  });
  it("ignores closed leads", () => {
    expect(needsFollowUp({ pipelineStage: "closed_won", lastInteractionAt: daysAgo(30) }, now)).toBe(false);
    expect(needsFollowUp({ pipelineStage: "closed_lost", lastInteractionAt: daysAgo(30) }, now)).toBe(false);
  });
  it("builds a Prisma filter that excludes null lastInteractionAt", () => {
    const w = followUpWhere(now);
    expect(w.lastInteractionAt.not).toBeNull();
    expect(w.lastInteractionAt.lt).toEqual(daysAgo(FOLLOW_UP_DAYS));
    expect(w.pipelineStage.notIn).toEqual(["closed_won", "closed_lost"]);
  });
});

describe("過期清除", () => {
  const yearsAgo = (y: number, extraDays = 0) => {
    const d = new Date(now);
    d.setFullYear(d.getFullYear() - y);
    return new Date(d.getTime() - extraDays * 86_400_000);
  };

  it("expires leads never interacted with, counted from createdAt", () => {
    expect(isExpired({ pipelineStage: "discovered", lastInteractionAt: null, createdAt: yearsAgo(LEAD_RETENTION_YEARS, 1) }, now)).toBe(true);
    expect(isExpired({ pipelineStage: "discovered", lastInteractionAt: null, createdAt: yearsAgo(1) }, now)).toBe(false);
  });
  it("counts from the last interaction when there is one", () => {
    expect(isExpired({ pipelineStage: "contacted", lastInteractionAt: yearsAgo(1), createdAt: yearsAgo(5) }, now)).toBe(false);
    expect(isExpired({ pipelineStage: "contacted", lastInteractionAt: yearsAgo(LEAD_RETENTION_YEARS, 1), createdAt: yearsAgo(5) }, now)).toBe(true);
  });
  it("keeps customers (closed_won)", () => {
    expect(isExpired({ pipelineStage: "closed_won", lastInteractionAt: null, createdAt: yearsAgo(10) }, now)).toBe(false);
  });
  it("Prisma filter covers both the null and non-null cases", () => {
    const w = expiredLeadWhere(now);
    expect(w.pipelineStage).toEqual({ not: "closed_won" });
    expect(w.OR).toEqual([
      { lastInteractionAt: { lt: yearsAgo(LEAD_RETENTION_YEARS) } },
      { lastInteractionAt: null, createdAt: { lt: yearsAgo(LEAD_RETENTION_YEARS) } },
    ]);
  });
  it("purgeLeads deletes (not just marks) expired leads and deletion requests", async () => {
    const calls: Record<string, unknown>[] = [];
    const db = {
      lead: {
        deleteMany: async ({ where }: { where: Record<string, unknown> }) => {
          calls.push(where);
          return { count: calls.length === 1 ? 3 : 1 };
        },
      },
    };
    await expect(purgeLeads(db, now)).resolves.toEqual({ expired: 3, requested: 1 });
    expect(calls).toEqual([expiredLeadWhere(now), { dataDeletionRequested: true }]);
  });
  it("leadExpiryDate is the retention period after the activity", () => {
    expect(leadExpiryDate(now).getFullYear()).toBe(now.getFullYear() + LEAD_RETENTION_YEARS);
  });
});

describe("隱私頁與個資告知寫的保存期限和程式一致", () => {
  const { readFileSync } = jest.requireActual<typeof import("node:fs")>("node:fs");
  const { join } = jest.requireActual<typeof import("node:path")>("node:path");
  const root = join(__dirname, "../..");
  it("privacy page uses the shared constant and names both data sources", () => {
    const page = readFileSync(join(root, "src/app/privacy/page.tsx"), "utf8");
    expect(page).toContain("LEAD_RETENTION_YEARS");
    expect(page).toContain("地政士開業資料");
    expect(page).toContain("政府資料開放授權條款");
    expect(page).not.toMatch(/12 個月/);
  });
  it("land privacy notice states the same retention", () => {
    const notice = readFileSync(join(root, "docs/outreach/land/privacy-notice.md"), "utf8");
    expect(notice).toContain(`滿 ${LEAD_RETENTION_YEARS} 年就刪除`);
  });
});
