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

describe("ingestLeads", () => {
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
