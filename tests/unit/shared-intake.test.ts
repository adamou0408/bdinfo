// 公司共用層：其他網站的流量與詢問送到 biz（docs/handoff/shared-intake.md）。
// 白名單、CORS（允許／擋掉／預檢）、site／source_site 欄位、頻率上限、依網站分組、/t.js。

const db = {
  pageView: { create: jest.fn(), findMany: jest.fn() },
  trafficSalt: { upsert: jest.fn(), deleteMany: jest.fn() },
  lead: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
  inquiry: { create: jest.fn(), count: jest.fn(), findMany: jest.fn() },
  interaction: { create: jest.fn() },
  $transaction: jest.fn(),
};
jest.mock("@/lib/prisma", () => ({ __esModule: true, default: db, prisma: db }));

import { NextRequest } from "next/server";
import {
  DEFAULT_SITES,
  PRIMARY_SITE,
  allowedSites,
  checkOrigin,
  corsHeaders,
  normalizeSite,
  siteFromOrigin,
} from "@/lib/sites";
import { MinuteLimiter, recordPageView, summarizeSites, summarizeWeek, type PageViewRow, type TrafficStore } from "@/services/traffic";
import { INQUIRY_HOURLY_LIMIT, listInquiries, submitInquiry, type InquiryStore } from "@/services/inquiry";
import { OPTIONS as TRACK_OPTIONS, POST as TRACK } from "@/app/api/track/route";
import { GET as INQ_GET, OPTIONS as INQ_OPTIONS, POST as INQ_POST } from "@/app/api/inquiries/route";
import { GET as TJS } from "@/app/t.js/route";
import { TRACKER_JS } from "@/lib/tracker-script";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const valid = { name: "王小姐", email: "wang@example.com", company: "", message: "月底對帳要三天，想先盤點" };

let ipSeq = 0;
const nextIp = () => `203.0.113.${++ipSeq}`;

beforeEach(() => {
  jest.clearAllMocks();
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db));
  db.trafficSalt.upsert.mockResolvedValue({ day: "d", salt: "s" });
  db.trafficSalt.deleteMany.mockResolvedValue({ count: 0 });
  db.pageView.create.mockResolvedValue({});
  db.inquiry.count.mockResolvedValue(0);
  db.lead.findFirst.mockResolvedValue(null);
  db.lead.create.mockResolvedValue({ id: "lead-new", tags: [] });
  db.inquiry.create.mockResolvedValue({ id: "inq-1" });
  db.interaction.create.mockResolvedValue({ id: "int-1" });
});

describe("白名單與 Origin 比對", () => {
  it("default list covers the company sites and always includes biz", () => {
    expect(allowedSites(undefined)).toEqual(expect.arrayContaining(DEFAULT_SITES));
    expect(allowedSites("tuan.aixmoment.com")).toEqual(["tuan.aixmoment.com", PRIMARY_SITE]);
  });

  it("INTAKE_SITES drops hosts outside aixmoment.com and junk", () => {
    const s = allowedSites(" WWW.Emo.aixmoment.com , evil.com, aixmoment.com.evil.com, *.aixmoment.com, ,new.aixmoment.com");
    expect(s.sort()).toEqual(["biz.aixmoment.com", "emo.aixmoment.com", "new.aixmoment.com"]);
  });

  it("normalizeSite only accepts listed hosts (www. folded)", () => {
    expect(normalizeSite("www.aixmoment.com")).toBe("aixmoment.com");
    expect(normalizeSite("TUAN.aixmoment.com")).toBe("tuan.aixmoment.com");
    expect(normalizeSite("unknown.aixmoment.com")).toBeNull();
    expect(normalizeSite(42)).toBeNull();
  });

  it.each([
    ["https://aixmoment.com", "aixmoment.com"],
    ["https://www.aixmoment.com", "aixmoment.com"],
    ["https://tuan.aixmoment.com", "tuan.aixmoment.com"],
    ["https://estate.aixmoment.com", "estate.aixmoment.com"],
  ])("allows %s", (origin, site) => {
    expect(siteFromOrigin(origin)).toBe(site);
  });

  it.each([
    "http://tuan.aixmoment.com", // 不是 https
    "https://tuan.aixmoment.com:8443", // 有埠號
    "https://tuan.aixmoment.com/", // 有路徑
    "https://evil.com",
    "https://aixmoment.com.evil.com",
    "https://evilaixmoment.com",
    "https://unknown.aixmoment.com", // 子網域但不在白名單
    "null",
    "not a url",
  ])("blocks %s", (origin) => {
    expect(siteFromOrigin(origin)).toBeNull();
    expect(checkOrigin(origin, "biz.aixmoment.com").kind).toBe("blocked");
  });

  it("same-origin (biz itself, local dev) and missing Origin", () => {
    expect(checkOrigin("https://biz.aixmoment.com", "biz.aixmoment.com")).toEqual({ kind: "same", site: PRIMARY_SITE });
    expect(checkOrigin("http://localhost:3000", "localhost:3000")).toEqual({ kind: "same", site: PRIMARY_SITE });
    expect(checkOrigin("http://localhost:3001", "localhost:3000").kind).toBe("blocked");
    expect(checkOrigin(null, "biz.aixmoment.com")).toEqual({ kind: "none" });
  });

  it("CORS headers echo the exact origin, never *", () => {
    const h = corsHeaders(checkOrigin("https://tuan.aixmoment.com", "biz.aixmoment.com"));
    expect(h["Access-Control-Allow-Origin"]).toBe("https://tuan.aixmoment.com");
    expect(h.Vary).toBe("Origin");
    expect(h["Access-Control-Allow-Credentials"]).toBeUndefined();
    expect(corsHeaders({ kind: "blocked" })).toEqual({ Vary: "Origin" });
    expect(corsHeaders({ kind: "none" })).toEqual({ Vary: "Origin" });
  });
});

const trackReq = (body: unknown, headers: Record<string, string> = {}) =>
  new NextRequest("https://biz.aixmoment.com/api/track", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "user-agent": CHROME, "x-forwarded-for": nextIp(), host: "biz.aixmoment.com", "content-type": "text/plain", ...headers },
  });

describe("POST /api/track 跨站", () => {
  it("records a whitelisted site with CORS headers; site comes from Origin, not body", async () => {
    const res = await TRACK(trackReq({ path: "/menu", site: "emo.aixmoment.com", referrer: "https://tuan.aixmoment.com/x" }, { origin: "https://tuan.aixmoment.com" }));
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-origin")).toBe("https://tuan.aixmoment.com");
    expect(db.pageView.create).toHaveBeenCalledTimes(1);
    const data = db.pageView.create.mock.calls[0][0].data;
    expect(data).toMatchObject({ site: "tuan.aixmoment.com", path: "/menu", referrerHost: null });
  });

  it("does not record or answer CORS for a non-whitelisted origin", async () => {
    const res = await TRACK(trackReq({ path: "/" }, { origin: "https://evil.com" }));
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
    expect(db.pageView.create).not.toHaveBeenCalled();
  });

  it("biz own pages keep site = biz; no Origin uses a whitelisted body.site", async () => {
    await TRACK(trackReq({ path: "/notes" }, { origin: "https://biz.aixmoment.com" }));
    await TRACK(trackReq({ path: "/" , site: "parking.aixmoment.com" }));
    await TRACK(trackReq({ path: "/" , site: "evil.com" }));
    expect(db.pageView.create.mock.calls.map((c) => c[0].data.site)).toEqual([PRIMARY_SITE, "parking.aixmoment.com", PRIMARY_SITE]);
  });

  it("OPTIONS preflight: allowed origin gets headers, others do not", async () => {
    const ok = await TRACK_OPTIONS(new NextRequest("https://biz.aixmoment.com/api/track", { method: "OPTIONS", headers: { origin: "https://emo.aixmoment.com", host: "biz.aixmoment.com" } }));
    expect(ok.status).toBe(204);
    expect(ok.headers.get("access-control-allow-origin")).toBe("https://emo.aixmoment.com");
    expect(ok.headers.get("access-control-allow-methods")).toContain("POST");
    const bad = await TRACK_OPTIONS(new NextRequest("https://biz.aixmoment.com/api/track", { method: "OPTIONS", headers: { origin: "https://evil.com", host: "biz.aixmoment.com" } }));
    expect(bad.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("rate limit is per source across all sites", async () => {
    const store: TrafficStore & { rows: PageViewRow[] } = {
      rows: [],
      saltFor: async () => "salt",
      insert: async (r) => {
        store.rows.push(r);
      },
    };
    const limiter = new MinuteLimiter(3);
    const now = new Date("2026-11-29T04:00:00Z");
    const ctx = (site: string) => ({ ip: "9.9.9.9", ua: CHROME, site });
    const out = [];
    for (const site of ["tuan.aixmoment.com", "emo.aixmoment.com", PRIMARY_SITE, "tuan.aixmoment.com"]) {
      out.push(await recordPageView({ path: "/" }, ctx(site), store, now, limiter));
    }
    expect(out).toEqual(["recorded", "recorded", "recorded", "limited"]);
    expect(store.rows.map((r) => r.site)).toEqual(["tuan.aixmoment.com", "emo.aixmoment.com", PRIMARY_SITE]);
  });
});

const inqReq = (body: unknown, headers: Record<string, string> = {}) =>
  new NextRequest("https://biz.aixmoment.com/api/inquiries", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", "x-forwarded-for": "5.6.7.8", host: "biz.aixmoment.com", ...headers },
  });

describe("POST /api/inquiries 跨站", () => {
  it("accepts a whitelisted site, stores source_site from Origin and answers CORS", async () => {
    const res = await INQ_POST(inqReq({ ...valid, source_site: "emo.aixmoment.com" }, { origin: "https://tuan.aixmoment.com" }));
    expect(res.status).toBe(201);
    expect(res.headers.get("access-control-allow-origin")).toBe("https://tuan.aixmoment.com");
    expect(db.inquiry.create.mock.calls[0][0].data.sourceSite).toBe("tuan.aixmoment.com");
    expect(db.interaction.create.mock.calls[0][0].data.summary).toContain("tuan.aixmoment.com");
  });

  it("403 for a non-whitelisted origin, nothing written", async () => {
    const res = await INQ_POST(inqReq(valid, { origin: "https://evil.com" }));
    expect(res.status).toBe(403);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
    expect(db.inquiry.count).not.toHaveBeenCalled();
    expect(db.inquiry.create).not.toHaveBeenCalled();
  });

  it("biz's own form keeps source_site = biz", async () => {
    expect((await INQ_POST(inqReq(valid, { origin: "https://biz.aixmoment.com" }))).status).toBe(201);
    expect(db.inquiry.create.mock.calls[0][0].data.sourceSite).toBe(PRIMARY_SITE);
  });

  it("hourly limit applies to cross-site posts too (429 keeps CORS so the page can show the message)", async () => {
    db.inquiry.count.mockResolvedValue(INQUIRY_HOURLY_LIMIT);
    const res = await INQ_POST(inqReq(valid, { origin: "https://estate.aixmoment.com" }));
    expect(res.status).toBe(429);
    expect(res.headers.get("access-control-allow-origin")).toBe("https://estate.aixmoment.com");
    expect(db.inquiry.create).not.toHaveBeenCalled();
  });

  it("honeypot: filled website field is silently dropped", async () => {
    const res = await INQ_POST(inqReq({ ...valid, website: "http://spam" }, { origin: "https://tuan.aixmoment.com" }));
    expect(res.status).toBe(201);
    expect(db.inquiry.create).not.toHaveBeenCalled();
  });

  it("OPTIONS preflight allows Content-Type for listed sites only", async () => {
    const ok = await INQ_OPTIONS(new NextRequest("https://biz.aixmoment.com/api/inquiries", { method: "OPTIONS", headers: { origin: "https://aixmoment.com", host: "biz.aixmoment.com" } }));
    expect(ok.headers.get("access-control-allow-origin")).toBe("https://aixmoment.com");
    expect(ok.headers.get("access-control-allow-headers")).toBe("Content-Type");
    const bad = await INQ_OPTIONS(new NextRequest("https://biz.aixmoment.com/api/inquiries", { method: "OPTIONS", headers: { origin: "https://x.aixmoment.com", host: "biz.aixmoment.com" } }));
    expect(bad.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("submitInquiry passes the site to the store", async () => {
    const saved: unknown[] = [];
    const store: InquiryStore = {
      countRecentByIp: async () => 0,
      save: async (_i, _h, _n, site) => {
        saved.push(site);
        return { inquiryId: "i", leadId: "l", merged: false };
      },
    };
    await submitInquiry(valid, "1.1.1.1", store, new Date(), "emo.aixmoment.com");
    await submitInquiry(valid, "1.1.1.1", store);
    expect(saved).toEqual(["emo.aixmoment.com", PRIMARY_SITE]);
  });
});

describe("GET /api/inquiries 帶 source_site", () => {
  const TOKEN = "t".repeat(40);
  const OLD = process.env.INTAKE_API_TOKEN;
  beforeEach(() => {
    process.env.INTAKE_API_TOKEN = TOKEN;
  });
  afterAll(() => {
    if (OLD === undefined) delete process.env.INTAKE_API_TOKEN;
    else process.env.INTAKE_API_TOKEN = OLD;
  });
  const row = (sourceSite: string) => ({
    id: "inq-1",
    status: "new",
    createdAt: new Date(),
    handledAt: null,
    sourceSite,
    payload: "not-decryptable",
    lead: { id: "l", companyName: "c", pipelineStage: "new", source: "網站詢問" },
  });

  it("returns source_site on each row and can filter by it", async () => {
    db.inquiry.findMany.mockResolvedValue([row("tuan.aixmoment.com")]);
    const res = await INQ_GET(new NextRequest("http://localhost/api/inquiries?status=new&source_site=tuan.aixmoment.com", { headers: { authorization: `Bearer ${TOKEN}` } }));
    expect(res.status).toBe(200);
    expect((await res.json()).data[0].sourceSite).toBe("tuan.aixmoment.com");
    expect(db.inquiry.findMany.mock.calls[0][0].where).toEqual({ status: "new", sourceSite: "tuan.aixmoment.com" });
    const bad = await INQ_GET(new NextRequest("http://localhost/api/inquiries?source_site=evil.com", { headers: { authorization: `Bearer ${TOKEN}` } }));
    expect(bad.status).toBe(400);
  });

  it("listInquiries defaults old rows to biz", async () => {
    db.inquiry.findMany.mockResolvedValue([{ ...row(""), sourceSite: undefined }]);
    expect((await listInquiries("new"))[0].sourceSite).toBe(PRIMARY_SITE);
  });
});

describe("週報依網站分組", () => {
  const v = (site: string | undefined, path: string, hash: string, day = "2026-11-23", ref: string | null = null) => ({
    day,
    site,
    path,
    referrerHost: ref,
    utmSource: null,
    device: "mobile" as const,
    visitorHash: hash,
  });

  it("groups pageviews, daily visitors and inquiries by site", () => {
    const sites = summarizeSites(
      [v("tuan.aixmoment.com", "/", "a"), v("tuan.aixmoment.com", "/menu", "a"), v("tuan.aixmoment.com", "/", "a", "2026-11-24"), v(undefined, "/", "b"), v("emo.aixmoment.com", "/", "c", "2026-11-23", "google.com")],
      [{ sourceSite: "emo.aixmoment.com" }, { sourceSite: null }, { sourceSite: "emo.aixmoment.com" }],
    );
    expect(sites.map((s) => [s.site, s.pageviews, s.visitors, s.inquiries])).toEqual([
      ["tuan.aixmoment.com", 3, 2, 0],
      ["emo.aixmoment.com", 1, 1, 2],
      [PRIMARY_SITE, 1, 1, 1],
    ]);
    expect(sites[1].referrers).toEqual([{ key: "google.com", count: 1 }]);
  });

  it("overall topPages prefixes other sites so their '/' pages are not merged; noteViews stay biz-only", () => {
    const w = summarizeWeek(
      { from: "2026-11-23", to: "2026-11-29" },
      [v(PRIMARY_SITE, "/", "a"), v("tuan.aixmoment.com", "/", "b"), v("emo.aixmoment.com", "/notes/x", "c"), v(PRIMARY_SITE, "/notes/y", "d")],
      [],
    );
    expect(w.topPages.map((p) => p.key).sort()).toEqual(["/", "/notes/y", "emo.aixmoment.com/notes/x", "tuan.aixmoment.com/"]);
    expect(w.noteViews).toBe(1);
    expect(w.sites).toHaveLength(3);
  });
});

describe("/t.js", () => {
  it("serves small JS with no cookies and a Do Not Track check", async () => {
    const res = TJS();
    expect(res.headers.get("content-type")).toContain("javascript");
    const js = await res.text();
    expect(js).toBe(TRACKER_JS);
    expect(js.length).toBeLessThan(1500);
    expect(js).toContain("doNotTrack");
    expect(js).toContain("globalPrivacyControl");
    expect(js).not.toMatch(/document\.cookie|localStorage|sessionStorage/);
    expect(js).toContain('credentials:"omit"');
    expect(() => new Function(js)).not.toThrow();
  });
});
