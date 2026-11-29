import { LandAgentDataSource } from "@/services/land-agent-source";
import {
  EXPORT_HEADER,
  buildLandLeadExport,
  countByCity,
  sortRows,
  toCsv,
  toExportRow,
} from "@/services/land-leads-export";

// 全部是虛構資料。
const CSV = [
  "Name,OfficeType,OfficeName,OfficeAddress,Fax,Name_of_Registration_with_the_guild",
  "王小明,單獨執業,王小明地政士事務所,臺中市西屯區虛構路1號,04-0000000,臺中市地政士公會",
  "李大華,共同執業,大華聯合地政士事務所,台中市北區虛構街2號,,臺中市地政士公會",
  "陳一,單獨執業,大華聯合地政士事務所,臺中市北區虛構街2號,,臺中市地政士公會",
  "張三,單獨執業,\"晴空,地政士事務所\",高雄市苓雅區虛構路3號,,高雄市地政士公會",
  "林四,單獨執業,林四地政士事務所,彰化縣彰化市虛構路4號,,彰化縣地政士公會",
].join("\n");

const source = (cities: string[]) =>
  new LandAgentDataSource(cities, async () => ({ ok: true, status: 200, text: async () => CSV }));

describe("land leads export", () => {
  it("keeps only the requested cities and maps the export columns", async () => {
    const { rows, counts } = await buildLandLeadExport(source(["臺中市", "高雄市"]));
    expect(rows.map((r) => r.officeName)).toEqual([
      "大華聯合地政士事務所",
      "王小明地政士事務所",
      "晴空,地政士事務所",
    ]);
    expect(rows[0]).toEqual({
      city: "臺中市",
      officeName: "大華聯合地政士事務所",
      address: "台中市北區虛構街2號",
      guild: "臺中市地政士公會",
      joint: true,
      personalName: false,
    });
    expect(rows[1].personalName).toBe(true);
    expect(counts.find((c) => c.city === "臺中市")).toEqual({ city: "臺中市", offices: 2, joint: 1, personalName: 1 });
    expect(counts.find((c) => c.city === "臺北市")?.offices).toBe(0);
  });

  it("never exports holder names, licence numbers or fax", async () => {
    const { csv } = await buildLandLeadExport(source(["臺中市", "高雄市"]));
    for (const s of ["李大華", "陳一", "張三", "04-0000000"]) expect(csv).not.toContain(s);
    // 王小明 only appears inside the office name itself.
    expect(csv.split("王小明").length - 1).toBe(1);
  });

  it("writes an Excel-friendly CSV with BOM, header and quoted commas", () => {
    const csv = toCsv([
      { city: "高雄市", officeName: '晴空,"A"所', address: "地址", guild: "", joint: false, personalName: false },
    ]);
    expect(csv.startsWith("﻿" + EXPORT_HEADER.join(","))).toBe(true);
    expect(csv).toContain('高雄市,"晴空,""A""所",地址,,否,否\r\n');
  });

  it("sorts six-city order, joint offices first", () => {
    const base = { address: "", guild: "", personalName: false };
    const sorted = sortRows([
      { ...base, city: "高雄市", officeName: "甲", joint: true },
      { ...base, city: "臺北市", officeName: "乙", joint: false },
      { ...base, city: "臺北市", officeName: "丙", joint: true },
    ]);
    expect(sorted.map((r) => r.officeName)).toEqual(["丙", "乙", "甲"]);
    expect(countByCity(sorted).map((c) => c.offices)).toEqual([2, 0, 0, 0, 0, 1]);
  });

  it("falls back to the address when a lead has no city tag", () => {
    const row = toExportRow({
      companyName: "某所",
      industry: "地政／代書",
      contactInfo: { address: "臺南市東區虛構路5號" },
      source: "moi_land_agent",
    } as never);
    expect(row.city).toBe("臺南市");
  });
});
