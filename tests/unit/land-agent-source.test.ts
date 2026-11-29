// Fixture mirrors the header and value formats of the MOI 地政士開業資料 CSV (data.gov.tw 25111),
// with invented people and offices.
import {
  LandAgentDataSource,
  LAND_AGENT_INDUSTRY,
  cityOf,
  mapLandAgentRows,
  officeKey,
  parseCities,
  parseCsv,
  type TextFetchLike,
} from "@/services/land-agent-source";
import { DEFAULT_GCIS_KEYWORDS, LeadScraperService } from "@/services/lead-scraper";
import { ingestLeads, leadTags, type LeadStore } from "@/services/lead-ingest";

jest.mock("@/lib/prisma", () => ({ __esModule: true, default: {} }));

const HEADER =
  "Name,YYYMMDD_ROC_of_license,Validity_period_of_license,License_No,PractingCause,OfficeType,OfficeName,OfficeAddress,Fax,Name_of_Registration_with_the_guild,YYYMMDD_ROC_of_Registration_with_the_guild";
const CSV =
  "﻿" +
  [
    HEADER,
    "王小明,111/10/24,116/02/23,100年北市地士字第000001號,自行開業,單獨開業,王小明地政士事務所,臺北市大同區測試路1號,02-11112222,社團法人台北市地政士公會,100/04/01",
    "李大華,112/01/02,117/01/01,101年中市地士字第000002號,共同執業,共同執業,示範地政士聯合事務所,臺中市西屯區範例路2號3樓,04  22223333 ,社團法人台中市地政士公會,101/05/05",
    "陳美玲,112/01/02,117/01/01,101年中市地士字第000003號,共同執業,共同執業,示範地政士聯合事務所,台中市西屯區範例路2號3樓,,社團法人台中市地政士公會,101/05/05",
    // Same office name, different city → a different office.
    "張志強,110/03/03,115/03/03,99年高市地士字第000004號,自行開業,單獨開業,示範地政士聯合事務所,高雄市苓雅區樣本街4號,,社團法人高雄市地政士公會,099/01/01",
    '林雅婷,110/03/03,115/03/03,99年桃市地士字第000005號,自行開業,單獨開業,"安心地政士事務所","桃園市中壢區引號路5號, 2樓",,,099/01/01',
    "缺地址,110/03/03,115/03/03,99年桃市地士字第000006號,自行開業,單獨開業,無址事務所,,,,",
  ].join("\r\n") +
  "\r\n";

const PERSONAL = ["王小明", "李大華", "陳美玲", "張志強", "林雅婷", "地士字", "116/02/23", "100/04/01"];

function fakeText(body: string, ok = true): { fetcher: TextFetchLike; urls: string[] } {
  const urls: string[] = [];
  return {
    urls,
    fetcher: async (url) => {
      urls.push(url);
      return { ok, status: ok ? 200 : 503, text: async () => body };
    },
  };
}

describe("parseCsv", () => {
  it("handles BOM, CRLF, quoted fields with commas and escaped quotes", () => {
    const rows = parseCsv('﻿a,b\r\n"x, y","say ""hi"""\r\n\r\n1,2');
    expect(rows).toEqual([
      { a: "x, y", b: 'say "hi"' },
      { a: "1", b: "2" },
    ]);
  });
  it("returns [] for empty input", () => {
    expect(parseCsv("")).toEqual([]);
  });
});

describe("helpers", () => {
  it("extracts and normalises the city", () => {
    expect(cityOf("台中市西屯區範例路2號")).toBe("臺中市");
    expect(cityOf("彰化縣員林市測試路")).toBe("彰化縣");
    expect(cityOf("")).toBe("");
  });
  it("keys offices on name + normalised address", () => {
    expect(officeKey("示範所", "臺中市 西屯區")).toBe(officeKey("示範所", "台中市西屯區"));
    expect(officeKey("示範所", "臺中市")).not.toBe(officeKey("示範所", "高雄市"));
  });
  it("parses the city env list", () => {
    expect(parseCities("臺中市, 彰化縣、南投縣")).toEqual(["臺中市", "彰化縣", "南投縣"]);
    expect(parseCities(undefined)).toEqual([]);
  });
});

describe("mapLandAgentRows", () => {
  const leads = mapLandAgentRows(parseCsv(CSV));

  it("collapses licence holders into one lead per office, keeping same-name offices in other cities", () => {
    expect(leads.map((l) => l.companyName)).toEqual([
      "王小明地政士事務所",
      "示範地政士聯合事務所",
      "示範地政士聯合事務所",
      "安心地政士事務所",
    ]);
    expect(new Set(leads.map((l) => l.dedupeKey)).size).toBe(4);
  });

  it("labels industry, scale, contact info and tags", () => {
    expect(leads[0]).toMatchObject({
      industry: LAND_AGENT_INDUSTRY,
      scale: "個人事務所",
      digitalMaturity: "low",
      source: "moi_land_agent",
      contactInfo: { address: "臺北市大同區測試路1號", fax: "02-11112222" },
    });
    expect(leads[0].tags).toEqual(
      expect.arrayContaining(["city:臺北市", "guild:社團法人台北市地政士公會", "personal-name"]),
    );
    expect(leads[1]).toMatchObject({
      scale: "聯合事務所",
      digitalMaturity: "medium",
      contactInfo: { fax: "04 22223333" },
    });
    expect(leads[1].tags).not.toContain("personal-name");
    // A solo practitioner using a 聯合 name is still treated as a joint office by name.
    expect(leads[2].scale).toBe("聯合事務所");
    expect(leads[3].contactInfo).toEqual({ address: "桃園市中壢區引號路5號, 2樓" });
  });

  it("never stores holder names, licence numbers or licence dates", () => {
    const stored = JSON.stringify(leads.map((l) => ({ ...l, tags: l.tags })));
    // 王小明 legitimately appears inside the office name itself; check the others.
    for (const s of PERSONAL.slice(1)) expect(stored).not.toContain(s);
    expect(stored.split("王小明").length - 1).toBe(1);
  });

  it("flags a joint office when a later holder's name is in the office name", () => {
    const rows = parseCsv(
      [
        HEADER,
        "甲,,,,共同執業,共同執業,乙地政士事務所,臺南市東區一路1號,,,",
        "乙,,,,共同執業,共同執業,乙地政士事務所,臺南市東區一路1號,,,",
      ].join("\n"),
    );
    expect(mapLandAgentRows(rows)[0].tags).toContain("personal-name");
  });
});

describe("LandAgentDataSource", () => {
  it("fetches the CSV and filters by city", async () => {
    const { fetcher, urls } = fakeText(CSV);
    const leads = await new LandAgentDataSource(["台中市"], fetcher, "https://example.test/csv").fetchLeads();
    expect(urls).toEqual(["https://example.test/csv"]);
    expect(leads).toHaveLength(1);
    expect(leads[0].contactInfo?.address).toContain("西屯區");
  });
  it("returns all offices when no city filter is set", async () => {
    const { fetcher } = fakeText(CSV);
    await expect(new LandAgentDataSource([], fetcher).fetchLeads()).resolves.toHaveLength(4);
  });
  it("survives HTTP errors and thrown fetches", async () => {
    await expect(new LandAgentDataSource([], fakeText("", false).fetcher).fetchLeads()).resolves.toEqual([]);
    const boom: TextFetchLike = async () => {
      throw new Error("blocked");
    };
    await expect(new LandAgentDataSource([], boom).fetchLeads()).resolves.toEqual([]);
  });
});

describe("integration with LeadScraperService / ingestLeads", () => {
  it("adds 地政／代書／不動產 to the GCIS keywords", () => {
    expect(DEFAULT_GCIS_KEYWORDS).toMatchObject({ 地政: "地政／代書", 代書: "地政／代書", 不動產: "不動產" });
  });

  it("dedupes by dedupeKey so same-name offices both survive, and writes tags", async () => {
    const { fetcher } = fakeText(CSV);
    const scraper = new LeadScraperService([
      new LandAgentDataSource([], fetcher),
      new LandAgentDataSource([], fetcher), // same data twice → still 4
    ]);
    const created: { name: string; tags: string[] }[] = [];
    const seen = new Set<string>();
    const store: LeadStore = {
      exists: async (l) => seen.has(l.dedupeKey!),
      create: async (l) => {
        seen.add(l.dedupeKey!);
        created.push({ name: l.companyName, tags: leadTags(l) });
      },
    };
    const first = await ingestLeads(scraper, store, "medium");
    expect(first).toEqual({ fetched: 4, created: 4, skipped: 0 });
    expect(created[0].tags[0]).toMatch(/^office:[0-9a-f]{16}$/);
    const second = await ingestLeads(scraper, store, "medium");
    expect(second).toEqual({ fetched: 4, created: 0, skipped: 4 });
  });
});
