// Fixture captured from the live GCIS 公司登記關鍵字查詢 API (2026-11-29).
import {
  GovBusinessDataSource,
  LeadScraperService,
  estimateScale,
  rocYear,
  estimateDigitalMaturity,
  type FetchLike,
} from "@/services/lead-scraper";
import { ingestLeads, type LeadStore } from "@/services/lead-ingest";

jest.mock("@/lib/prisma", () => ({ __esModule: true, default: {} }));

const fixture = [
  {
    Business_Accounting_NO: "00000096",
    Company_Name: "新樹食品企業有限公司",
    Company_Status: "01",
    Capital_Stock_Amount: 1000000,
    Paid_In_Capital_Amount: 0,
    Responsible_Name: "潘虹諺",
    Company_Location: "屏東縣長治鄉德和村德和路109-1號1樓",
    Company_Setup_Date: "1131203",
  },
  {
    Business_Accounting_NO: "12345678",
    Company_Name: "老字號食品股份有限公司",
    Company_Status: "01",
    Capital_Stock_Amount: 50000000,
    Paid_In_Capital_Amount: 30000000,
    Company_Location: "臺中市南屯區工業區二十四路27號",
    Company_Setup_Date: "0760221",
  },
];

function fakeFetch(body: unknown, ok = true): { fetcher: FetchLike; urls: string[] } {
  const urls: string[] = [];
  return {
    urls,
    fetcher: async (url) => {
      urls.push(url);
      return { ok, status: ok ? 200 : 503, json: async () => body };
    },
  };
}

describe("GCIS helpers", () => {
  it("converts ROC dates", () => {
    expect(rocYear("1131203")).toBe(2024);
    expect(rocYear("0760221")).toBe(1987);
    expect(rocYear("")).toBeNull();
  });
  it("estimates scale by capital", () => {
    expect(estimateScale(1_000_000)).toBe("小型企業");
    expect(estimateScale(30_000_000)).toBe("中型企業");
    expect(estimateScale(1_000_000_000)).toBe("大型企業");
    expect(estimateScale(0)).toBe("未知");
  });
  it("flags old SMEs as low digital maturity", () => {
    expect(estimateDigitalMaturity(30_000_000, 1987)).toBe("low");
    expect(estimateDigitalMaturity(1_000_000, 2024)).toBe("medium");
    expect(estimateDigitalMaturity(1e10, 1987)).toBe("high");
  });
});

describe("GovBusinessDataSource", () => {
  it("maps registry records and never stores the responsible person's name", async () => {
    const { fetcher, urls } = fakeFetch(fixture);
    const src = new GovBusinessDataSource({ 食品: "食品加工" }, 10, fetcher, 0);
    const leads = await src.fetchLeads();
    expect(urls[0]).toContain(encodeURIComponent("Company_Name like 食品 and Company_Status eq 01"));
    expect(leads).toHaveLength(2);
    expect(leads[0]).toMatchObject({
      companyName: "新樹食品企業有限公司",
      industry: "食品加工",
      scale: "小型企業",
      businessId: "00000096",
      contactInfo: { address: "屏東縣長治鄉德和村德和路109-1號1樓" },
    });
    expect(leads[1].digitalMaturity).toBe("low");
    expect(JSON.stringify(leads)).not.toContain("潘虹諺");
  });
  it("survives HTTP errors", async () => {
    const { fetcher } = fakeFetch(null, false);
    const src = new GovBusinessDataSource({ 食品: "食品加工" }, 10, fetcher, 0);
    await expect(src.fetchLeads()).resolves.toEqual([]);
  });
});

describe("GovBusinessDataSource paging", () => {
  const page = (n: number, start = 0) =>
    Array.from({ length: n }, (_, i) => ({
      Business_Accounting_NO: String(10000000 + start + i),
      Company_Name: `測試公司${start + i}`,
      Company_Status: "01",
      Capital_Stock_Amount: 1_000_000,
    }));
  const skipOf = (url: string) => Number(new URL(url).searchParams.get("$skip"));

  it("advances $skip per keyword between runs and wraps at the end", async () => {
    const urls: string[] = [];
    // 120 companies for 食品, 3 for 機械.
    const data: Record<string, number> = { 食品: 120, 機械: 3 };
    const fetcher: FetchLike = async (url) => {
      urls.push(url);
      const kw = new URL(url).searchParams.get("$filter")!.includes("食品") ? "食品" : "機械";
      const skip = skipOf(url);
      const top = Number(new URL(url).searchParams.get("$top"));
      const n = Math.max(0, Math.min(top, data[kw] - skip));
      return { ok: true, status: 200, json: async () => page(n, skip) };
    };
    const src = new GovBusinessDataSource({ 食品: "食品加工", 機械: "機械製造" }, 50, fetcher, 0);

    await src.fetchLeads();
    expect(urls.map(skipOf)).toEqual([0, 0]);
    expect(src.saveState()).toEqual({ 食品: 50, 機械: 0 });

    // State survives a round trip through JSON (how lead-ingest stores it).
    const restored = new GovBusinessDataSource({ 食品: "食品加工", 機械: "機械製造" }, 50, fetcher, 0);
    restored.loadState(JSON.parse(JSON.stringify(src.saveState())));
    const second = await restored.fetchLeads();
    expect(urls.slice(2).map(skipOf)).toEqual([50, 0]);
    expect(second.some((l) => l.companyName === "測試公司50")).toBe(true);

    await restored.fetchLeads(); // 食品 100..119 → short page → wrap
    expect(restored.saveState()).toEqual({ 食品: 0, 機械: 0 });
  });

  it("keeps the offset when a keyword fails and reports the error", async () => {
    const fetcher: FetchLike = async () => ({ ok: false, status: 503, json: async () => null });
    const src = new GovBusinessDataSource({ 食品: "食品加工" }, 50, fetcher, 0);
    src.loadState({ 食品: 100, junk: -1 });
    await src.fetchLeads();
    expect(src.saveState()).toEqual({ 食品: 100 });
    expect(src.lastError).toContain("HTTP 503");
  });

  it("tags the city from the registered address", async () => {
    const { fetcher } = fakeFetch(fixture);
    const leads = await new GovBusinessDataSource({ 食品: "食品加工" }, 10, fetcher, 0).fetchLeads();
    expect(leads[0].tags).toEqual(["city:屏東縣"]);
    expect(leads[1].tags).toEqual(["city:臺中市"]);
  });
});

describe("ingestLeads", () => {
  it("records each run with per-source results and persists source state", async () => {
    const { fetcher } = fakeFetch(fixture);
    const gcis = new GovBusinessDataSource({ 食品: "食品加工" }, 2, fetcher, 0);
    const scraper = new LeadScraperService([
      gcis,
      { name: "壞掉的來源", fetchLeads: async () => { throw new Error("source down"); } },
    ]);
    const state = new Map<string, unknown>([["gcis.offsets", { 食品: 4 }]]);
    const runs: unknown[] = [];
    const store: LeadStore = {
      exists: async () => false,
      create: async () => {},
      loadState: async (k) => state.get(k) ?? null,
      saveState: async (k, v) => { state.set(k, v); },
      recordRun: async (r) => { runs.push(r); },
    };
    await ingestLeads(scraper, store, "high", "scheduler");
    expect(state.get("gcis.offsets")).toEqual({ 食品: 6 });
    expect(runs).toHaveLength(1);
    expect(runs[0]).toMatchObject({
      trigger: "scheduler",
      status: "partial",
      fetched: 2,
      created: 2,
      sources: [
        { name: "商工登記", fetched: 2 },
        { name: "壞掉的來源", fetched: 0, error: "source down" },
      ],
    });
  });

  it("records a failed run when storing throws, then rethrows", async () => {
    const { fetcher } = fakeFetch(fixture);
    const scraper = new LeadScraperService([new GovBusinessDataSource({ 食品: "食品加工" }, 10, fetcher, 0)]);
    const runs: { status: string; error?: string }[] = [];
    const store: LeadStore = {
      exists: async () => { throw new Error("db down"); },
      create: async () => {},
      recordRun: async (r) => { runs.push(r); },
    };
    await expect(ingestLeads(scraper, store, "high")).rejects.toThrow("db down");
    expect(runs).toEqual([expect.objectContaining({ status: "failed", error: "db down", trigger: "manual" })]);
  });

  it("creates new leads, skips existing ones, and applies the maturity filter", async () => {
    const { fetcher } = fakeFetch(fixture);
    const scraper = new LeadScraperService([
      new GovBusinessDataSource({ 食品: "食品加工" }, 10, fetcher, 0),
      { fetchLeads: async () => { throw new Error("source down"); } },
    ]);
    const created: string[] = [];
    const store: LeadStore = {
      exists: async (l) => l.businessId === "12345678",
      create: async (l) => { created.push(l.companyName); },
    };
    const result = await ingestLeads(scraper, store, "medium");
    expect(result).toEqual({ fetched: 2, created: 1, skipped: 1 });
    expect(created).toEqual(["新樹食品企業有限公司"]);
  });
});
