// Spec: specs/market-development-tool/spec.md — US-MD-001
// Task: specs/market-development-tool/tasks.md — Task 4

import { LandAgentDataSource, cityOf } from "@/services/land-agent-source";
export { LandAgentDataSource };

export interface LeadData {
  companyName: string;
  industry: string;
  scale: string;
  contactInfo?: Record<string, unknown>;
  source: string;
  sourceUrl?: string;
  digitalMaturity?: string;
  /** 統一編號 when known — used for deduplication. */
  businessId?: string;
  /** Source-specific unique key when there is no 統編 (e.g. "office:<hash>"); also stored as a tag. */
  dedupeKey?: string;
  /** Extra CRM tags (city, guild, flags). */
  tags?: string[];
}

export interface DataSource {
  /** Shown in the dashboard's "上次匯入" report. */
  name?: string;
  /** Set by fetchLeads when (part of) the fetch failed; sources still resolve so one bad source never blocks the rest. */
  lastError?: string;
  fetchLeads(): Promise<LeadData[]>;
}

/** A source that must remember something between runs (e.g. a pagination offset). Persisted by lead-ingest. */
export interface StatefulSource extends DataSource {
  stateKey: string;
  loadState(value: unknown): void;
  saveState(): unknown;
}

export function isStatefulSource(s: DataSource): s is StatefulSource {
  return typeof (s as StatefulSource).stateKey === "string";
}

export interface SourceReport {
  name: string;
  fetched: number;
  error?: string;
}

export type FetchLike = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

/** Raw record shape returned by the GCIS 公司登記關鍵字查詢 API. */
export interface GcisCompanyRecord {
  Business_Accounting_NO: string;
  Company_Name: string;
  Company_Status?: string;
  Capital_Stock_Amount?: number;
  Paid_In_Capital_Amount?: number;
  Company_Location?: string;
  Company_Setup_Date?: string; // ROC date, e.g. "1131203"
}

/** Search keyword → industry label (traditional industries per spec US-MD-001). */
export const DEFAULT_GCIS_KEYWORDS: Record<string, string> = {
  食品: "食品加工",
  機械: "機械製造",
  紡織: "紡織",
  營造: "營建",
  物流: "物流",
  農產: "農業",
  塑膠: "塑膠製品",
  五金: "金屬製品",
  // 地政／代書線排第一（docs/flywheel/GOAL.md）。地政士多為執業登記而非公司登記，
  // 主力名單來自 LandAgentDataSource；這裡補抓少數以公司型態登記的業者。
  地政: "地政／代書",
  代書: "地政／代書",
  不動產: "不動產",
};

const GCIS_KEYWORD_API =
  "https://data.gcis.nat.gov.tw/od/data/api/6BBA2268-1367-4B42-9CCA-BC17499EBE8C";

/** Taiwan SME threshold (中小企業認定標準): paid-in capital ≤ NT$80M. */
export function estimateScale(capital: number): string {
  if (capital <= 0) return "未知";
  if (capital < 5_000_000) return "小型企業";
  if (capital <= 80_000_000) return "中型企業";
  return "大型企業";
}

/** Convert ROC date "1131203" / "0760221" to Gregorian year (2024 / 1987). */
export function rocYear(rocDate?: string): number | null {
  if (!rocDate || !/^\d{7}$/.test(rocDate)) return null;
  return parseInt(rocDate.slice(0, 3), 10) + 1911;
}

/**
 * Heuristic: long-established SMEs are the likeliest to run on paper/Excel.
 * Registry data carries no direct digital signal, so this is only a first cut.
 */
export function estimateDigitalMaturity(capital: number, setupYear: number | null): string {
  const isSme = capital > 0 && capital <= 80_000_000;
  if (isSme && setupYear !== null && setupYear < 2005) return "low";
  if (isSme) return "medium";
  return "high";
}

export function mapGcisRecord(rec: GcisCompanyRecord, industry: string): LeadData {
  const capital = rec.Paid_In_Capital_Amount || rec.Capital_Stock_Amount || 0;
  const setupYear = rocYear(rec.Company_Setup_Date);
  const city = rec.Company_Location ? cityOf(rec.Company_Location) : "";
  return {
    companyName: rec.Company_Name,
    industry,
    scale: estimateScale(capital),
    // Responsible_Name is personal data (個資法) and deliberately not stored.
    contactInfo: rec.Company_Location ? { address: rec.Company_Location } : undefined,
    source: "gov_business",
    sourceUrl: `${GCIS_KEYWORD_API}?$format=json&$filter=Business_Accounting_NO eq ${rec.Business_Accounting_NO}`,
    digitalMaturity: estimateDigitalMaturity(capital, setupYear),
    businessId: rec.Business_Accounting_NO,
    ...(city ? { tags: [`city:${city}`] } : {}),
  };
}

/**
 * 商工登記資料來源 — 經濟部商工登記公示資料 open data API (free, official).
 * Queries active companies (Company_Status 01) whose name contains each keyword.
 *
 * Each keyword keeps its own `$skip` offset between runs (persisted by lead-ingest via StatefulSource),
 * so every daily run reads the next page instead of the same first 50 companies. When a page comes back
 * short (end of results) the offset wraps to 0, picking up companies registered since the last pass.
 */
export class GovBusinessDataSource implements StatefulSource {
  name = "商工登記";
  stateKey = "gcis.offsets";
  lastError?: string;
  private offsets: Record<string, number> = {};

  constructor(
    private keywords: Record<string, string> = DEFAULT_GCIS_KEYWORDS,
    private perKeyword = 50,
    private fetcher: FetchLike = (url) => fetch(url),
    private delayMs = 500,
  ) {}

  loadState(value: unknown): void {
    this.offsets = {};
    if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        if (typeof v === "number" && Number.isInteger(v) && v >= 0) this.offsets[k] = v;
      }
    }
  }

  saveState(): Record<string, number> {
    return { ...this.offsets };
  }

  async fetchLeads(): Promise<LeadData[]> {
    const leads: LeadData[] = [];
    const errors: string[] = [];
    for (const [keyword, industry] of Object.entries(this.keywords)) {
      const skip = this.offsets[keyword] ?? 0;
      const filter = `Company_Name like ${keyword} and Company_Status eq 01`;
      const url = `${GCIS_KEYWORD_API}?$format=json&$filter=${encodeURIComponent(filter)}&$skip=${skip}&$top=${this.perKeyword}`;
      try {
        const res = await this.fetcher(url);
        if (!res.ok) {
          // Keep the offset so tomorrow retries the same page.
          errors.push(`${keyword}: HTTP ${res.status}`);
          console.error(`[GCIS] keyword ${keyword} failed: HTTP ${res.status}`);
        } else {
          const body = await res.json();
          const records = Array.isArray(body) ? (body as GcisCompanyRecord[]) : [];
          for (const rec of records) {
            if (rec?.Company_Name && rec.Business_Accounting_NO) {
              leads.push(mapGcisRecord(rec, industry));
            }
          }
          this.offsets[keyword] = records.length < this.perKeyword ? 0 : skip + records.length;
        }
      } catch (err) {
        errors.push(`${keyword}: ${err instanceof Error ? err.message : String(err)}`);
        console.error(`[GCIS] keyword ${keyword} error:`, err);
      }
      if (this.delayMs > 0) await new Promise((r) => setTimeout(r, this.delayMs));
    }
    this.lastError = errors.length ? errors.join("; ") : undefined;
    return leads;
  }
}

/**
 * 政府招標資料來源 — SAMPLE DATA ONLY (enabled with LEAD_SAMPLE_DATA=true).
 */
export class GovTenderDataSource implements DataSource {
  name = "招標（範例）";
  async fetchLeads(): Promise<LeadData[]> {
    // Placeholder: real implementation will call 政府電子採購網 API
    return [
      {
        companyName: "綠能科技股份有限公司",
        industry: "能源科技",
        scale: "大型企業",
        source: "gov_tender",
        sourceUrl: "https://web.pcc.gov.tw/example/1",
        digitalMaturity: "medium",
      },
      {
        companyName: "傳統機械股份有限公司",
        industry: "機械製造",
        scale: "中型企業",
        source: "gov_tender",
        sourceUrl: "https://web.pcc.gov.tw/example/2",
        digitalMaturity: "low",
      },
    ];
  }
}

/**
 * 新聞報導資料來源 — SAMPLE DATA ONLY (enabled with LEAD_SAMPLE_DATA=true).
 */
export class NewsDataSource implements DataSource {
  name = "新聞（範例）";
  async fetchLeads(): Promise<LeadData[]> {
    // Placeholder: real implementation will scrape/aggregate news sources
    return [
      {
        companyName: "老字號紡織廠股份有限公司",
        industry: "紡織",
        scale: "中型企業",
        source: "news",
        sourceUrl: "https://news.example.com/article/123",
        digitalMaturity: "low",
      },
      {
        companyName: "美味食品有限公司",
        industry: "食品加工",
        scale: "小型企業",
        source: "news",
        sourceUrl: "https://news.example.com/article/456",
        digitalMaturity: "low",
      },
    ];
  }
}

const DIGITAL_MATURITY_ORDER = ["low", "medium", "high"];

export class LeadScraperService {
  readonly sources: DataSource[];
  /** Per-source outcome of the most recent scrapeAll(). */
  lastReport: SourceReport[] = [];

  constructor(sources: DataSource[]) {
    this.sources = sources;
  }

  /**
   * Scrape all configured data sources, deduplicate by dedupeKey (else companyName),
   * and return the merged results. When duplicates exist the first
   * occurrence is kept and additional source URLs are discarded
   * (the earliest source wins).
   */
  async scrapeAll(): Promise<LeadData[]> {
    // One failing source must not block the others.
    const settled = await Promise.allSettled(
      this.sources.map((source) => source.fetchLeads()),
    );
    this.lastReport = settled.map((r, i) => {
      const source = this.sources[i];
      const name = source.name ?? `source${i + 1}`;
      if (r.status === "rejected") {
        return { name, fetched: 0, error: r.reason instanceof Error ? r.reason.message : String(r.reason) };
      }
      return { name, fetched: r.value.length, ...(source.lastError ? { error: source.lastError } : {}) };
    });
    const allResults = settled.map((r) => (r.status === "fulfilled" ? r.value : []));

    const merged = new Map<string, LeadData>();
    for (const results of allResults) {
      for (const lead of results) {
        const key = lead.dedupeKey ?? lead.companyName;
        if (!merged.has(key)) {
          merged.set(key, lead);
        }
      }
    }

    return Array.from(merged.values());
  }

  /**
   * Filter leads to only those whose industry is in the provided list.
   */
  filterByIndustry(leads: LeadData[], industries: string[]): LeadData[] {
    return leads.filter((lead) => industries.includes(lead.industry));
  }

  /**
   * Filter leads whose digitalMaturity is at or below the specified maxLevel.
   * Maturity ordering: low < medium < high.
   */
  filterByDigitalMaturity(leads: LeadData[], maxLevel: string): LeadData[] {
    const maxIndex = DIGITAL_MATURITY_ORDER.indexOf(maxLevel);
    if (maxIndex === -1) return leads;

    return leads.filter((lead) => {
      if (!lead.digitalMaturity) return true;
      const idx = DIGITAL_MATURITY_ORDER.indexOf(lead.digitalMaturity);
      return idx === -1 || idx <= maxIndex;
    });
  }
}

// Default instance: real registry data; sample sources only when explicitly enabled
// so fake companies never land in a production CRM.
const leadScraperService = new LeadScraperService([
  new LandAgentDataSource(),
  new GovBusinessDataSource(),
  ...(process.env.LEAD_SAMPLE_DATA === "true"
    ? [new GovTenderDataSource(), new NewsDataSource()]
    : []),
]);

export default leadScraperService;
