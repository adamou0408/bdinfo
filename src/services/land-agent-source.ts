// 地政士事務所潛在客戶資料來源
// 來源：內政部地政司「地政士開業資料」（data.gov.tw 資料集 25111，政府資料開放授權條款第 1 版）
// 全國「執照有效並已註冊開業」的地政士，一人一列；本模組把它轉成「一間事務所一筆 lead」。
//
// 個資處理（見 docs/handoff/land-leads.md）：
// - 不存：姓名、執照字號、執照核發／有效日期、加入公會日期（都是指向自然人的欄位）。
// - 存：事務所名稱、事務所地址、傳真、所屬公會、事務所類別。這些是地政士法要求公開的執業資訊。
// - 事務所名稱常就是「某某地政士事務所」，等於含有人名。名稱是聯絡事務所必須的識別，所以保留，
//   但加上 `personal-name` 標籤，提醒後續外展要先寄個資告知，並在當事人要求時刪除。

import type { DataSource, LeadData } from "@/services/lead-scraper";

export const MOI_LAND_AGENT_CSV =
  "https://opdadm.moi.gov.tw/api/v1/no-auth/resource/api/dataset/862A6771-490E-43C1-BAF5-857E1E36D714/resource/B6125F28-4319-4716-9C49-501A32623BB7/download";
export const MOI_LAND_AGENT_DATASET_URL = "https://data.gov.tw/dataset/25111";

export const LAND_AGENT_INDUSTRY = "地政／代書";

export type TextFetchLike = (url: string) => Promise<{ ok: boolean; status: number; text(): Promise<string> }>;

/** One row of the MOI CSV (only the columns we read). */
export interface LandAgentRow {
  Name?: string;
  OfficeType?: string;
  OfficeName?: string;
  OfficeAddress?: string;
  Fax?: string;
  Name_of_Registration_with_the_guild?: string;
}

/** Minimal RFC 4180 CSV parser (handles quotes, escaped quotes, CRLF, BOM). */
export function parseCsv(text: string): Record<string, string>[] {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.some((c) => c.trim() !== ""));
  if (!header) return [];
  const keys = header.map((h) => h.trim());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

const clean = (s?: string) => (s ?? "").replace(/\s+/g, " ").trim();

/** 臺/台 normalisation so the same address written two ways dedupes. */
const normAddr = (s: string) => clean(s).replace(/台/g, "臺").replace(/\s/g, "");

/** 32-bit FNV-1a, hex. Pure JS so this module stays edge-safe (no node:crypto). */
export function fnv1a(s: string, seed = 0x811c9dc5): string {
  let h = seed;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** Stable office key: the same name can exist in several cities, so key on name + address. */
export function officeKey(officeName: string, address: string): string {
  const input = `${clean(officeName)}|${normAddr(address)}`;
  // Two differently seeded 32-bit hashes → 64 bits, so ~10k offices have negligible collision odds.
  return `office:${fnv1a(input)}${fnv1a(input, 0x01234567)}`;
}

/** "臺中市西屯區…" → "臺中市"; returns "" when no 縣/市 prefix is found. */
export function cityOf(address: string): string {
  const m = normAddr(address).match(/^(.{2}[縣市])/);
  return m ? m[1] : "";
}

/**
 * Collapse per-person rows into one lead per office.
 * Holder names are read only to set the `personal-name` flag and are never copied into the lead.
 */
export function mapLandAgentRows(rows: LandAgentRow[]): LeadData[] {
  const byOffice = new Map<string, LeadData>();
  for (const r of rows) {
    const officeName = clean(r.OfficeName);
    const address = clean(r.OfficeAddress);
    if (!officeName || !address) continue;
    const key = officeKey(officeName, address);
    const holder = clean(r.Name);
    const hasPersonalName = Boolean(holder) && officeName.includes(holder);
    const existing = byOffice.get(key);
    if (existing) {
      // Several licence holders at one address = a joint office.
      existing.scale = "聯合事務所";
      existing.digitalMaturity = "medium";
      if (hasPersonalName && !existing.tags?.includes("personal-name")) existing.tags?.push("personal-name");
      continue;
    }
    const joint = clean(r.OfficeType) === "共同執業" || /聯合/.test(officeName);
    const fax = clean(r.Fax);
    const guild = clean(r.Name_of_Registration_with_the_guild);
    const city = cityOf(address);
    const tags = [key];
    if (city) tags.push(`city:${city}`);
    if (guild) tags.push(`guild:${guild}`);
    if (hasPersonalName) tags.push("personal-name");
    byOffice.set(key, {
      companyName: officeName,
      industry: LAND_AGENT_INDUSTRY,
      scale: joint ? "聯合事務所" : "個人事務所",
      contactInfo: { address, ...(fax ? { fax } : {}) },
      source: "moi_land_agent",
      sourceUrl: MOI_LAND_AGENT_DATASET_URL,
      // Heuristic only: one-person offices are the likeliest to still run on paper.
      digitalMaturity: joint ? "medium" : "low",
      dedupeKey: key,
      tags,
    });
  }
  return Array.from(byOffice.values());
}

/**
 * 內政部地政司「地政士開業資料」全國 CSV。
 * `cities` limits the output (e.g. ["臺中市","彰化縣"]); empty = nationwide (~9,700 offices).
 */
export class LandAgentDataSource implements DataSource {
  name = "地政士開業資料";
  lastError?: string;
  constructor(
    private cities: string[] = parseCities(process.env.LAND_LEADS_CITIES),
    private fetcher: TextFetchLike = (url) => fetch(url),
    private url: string = MOI_LAND_AGENT_CSV,
  ) {}

  async fetchLeads(): Promise<LeadData[]> {
    this.lastError = undefined;
    try {
      const res = await this.fetcher(this.url);
      if (!res.ok) {
        this.lastError = `HTTP ${res.status}`;
        console.error(`[MOI land agents] HTTP ${res.status}`);
        return [];
      }
      const leads = mapLandAgentRows(parseCsv(await res.text()) as LandAgentRow[]);
      if (this.cities.length === 0) return leads;
      const wanted = new Set(this.cities.map(normAddr));
      return leads.filter((l) => wanted.has(cityOf(String(l.contactInfo?.address ?? ""))));
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : String(err);
      console.error("[MOI land agents] error:", err);
      return [];
    }
  }
}

export function parseCities(env?: string): string[] {
  return (env ?? "")
    .split(/[,，、\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
