// 地政士事務所名單匯出（給合夥人用的 CSV）
// 資料來自 land-agent-source（內政部地政司「地政士開業資料」）。
// 匯出的 CSV 含事務所名稱與地址，其中不少名稱就是人名，所以 **不進 git**：
// 預設寫到 out/（已在 .gitignore）。見 docs/outreach/land/README.md。

import { cityOf, type LandAgentDataSource } from "@/services/land-agent-source";
import type { LeadData } from "@/services/lead-scraper";

/** 六都，順序即輸出順序。 */
export const SIX_CITIES = ["臺北市", "新北市", "桃園市", "臺中市", "臺南市", "高雄市"] as const;

export const EXPORT_HEADER = ["縣市", "事務所名稱", "地址", "所屬公會", "是否聯合事務所", "是否含人名標記"] as const;

export interface LandLeadExportRow {
  city: string;
  officeName: string;
  address: string;
  guild: string;
  joint: boolean;
  personalName: boolean;
}

const tagValue = (tags: string[] | undefined, prefix: string) =>
  tags?.find((t) => t.startsWith(prefix))?.slice(prefix.length) ?? "";

/** LeadData → 匯出列。傳真不匯出（第一次接觸由合夥人透過人脈或公會，不用傳真）。 */
export function toExportRow(lead: LeadData): LandLeadExportRow {
  const address = String(lead.contactInfo?.address ?? "");
  return {
    city: tagValue(lead.tags, "city:") || cityOf(address),
    officeName: lead.companyName,
    address,
    guild: tagValue(lead.tags, "guild:"),
    joint: lead.scale === "聯合事務所",
    personalName: Boolean(lead.tags?.includes("personal-name")),
  };
}

/** 依六都順序，再依聯合事務所優先、名稱排序。 */
export function sortRows(rows: LandLeadExportRow[]): LandLeadExportRow[] {
  const order = (c: string) => {
    const i = (SIX_CITIES as readonly string[]).indexOf(c);
    return i === -1 ? SIX_CITIES.length : i;
  };
  return [...rows].sort(
    (a, b) =>
      order(a.city) - order(b.city) ||
      Number(b.joint) - Number(a.joint) ||
      a.officeName.localeCompare(b.officeName, "zh-Hant"),
  );
}

const csvCell = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** UTF-8 BOM + CRLF，Excel 直接開不會亂碼。 */
export function toCsv(rows: LandLeadExportRow[]): string {
  const yn = (b: boolean) => (b ? "是" : "否");
  const lines = [
    EXPORT_HEADER.join(","),
    ...rows.map((r) =>
      [r.city, r.officeName, r.address, r.guild, yn(r.joint), yn(r.personalName)].map(csvCell).join(","),
    ),
  ];
  return "﻿" + lines.join("\r\n") + "\r\n";
}

export interface CityCount {
  city: string;
  offices: number;
  joint: number;
  personalName: number;
}

export function countByCity(rows: LandLeadExportRow[]): CityCount[] {
  return SIX_CITIES.map((city) => {
    const inCity = rows.filter((r) => r.city === city);
    return {
      city,
      offices: inCity.length,
      joint: inCity.filter((r) => r.joint).length,
      personalName: inCity.filter((r) => r.personalName).length,
    };
  });
}

/** 抓資料並轉成匯出列（source 由呼叫端建立，方便測試注入）。 */
export async function buildLandLeadExport(source: Pick<LandAgentDataSource, "fetchLeads">) {
  const rows = sortRows((await source.fetchLeads()).map(toExportRow));
  return { rows, csv: toCsv(rows), counts: countByCity(rows) };
}
