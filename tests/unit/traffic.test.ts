// 第一方流量統計：機器人過濾、清理、每日雜湊、週區間、彙整、AI 接口驗證。

const db = {
  pageView: { create: jest.fn(), findMany: jest.fn() },
  trafficSalt: { upsert: jest.fn(), deleteMany: jest.fn() },
  inquiry: { findMany: jest.fn() },
};
jest.mock("@/lib/prisma", () => ({ __esModule: true, default: db, prisma: db }));
jest.mock("@/lib/auth-guard", () => ({
  requireAuth: jest.fn(async () => ({ error: new Response(JSON.stringify({ error: "未認證" }), { status: 401 }), session: null })),
}));

import { NextRequest } from "next/server";
import {
  cleanPath,
  cleanUtm,
  deviceOf,
  MinuteLimiter,
  PAGE_VIEW_RETENTION_MONTHS,
  purgeTraffic,
  rateKey,
  retentionCutoff,
  TRACK_LIMIT_PER_MINUTE,
  isBot,
  recordPageView,
  referrerHost,
  summarizeWeek,
  taipeiDay,
  visitorHash,
  weekRange,
  type PageViewRow,
  type TrafficStore,
} from "@/services/traffic";
import { GET } from "@/app/api/traffic/weekly/route";
import { POST as TRACK } from "@/app/api/track/route";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IPAD = "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/604.1";

function fakeStore(): TrafficStore & { rows: PageViewRow[] } {
  const rows: PageViewRow[] = [];
  return { rows, saltFor: jest.fn(async (day: string) => `salt-${day}`), insert: jest.fn(async (r) => void rows.push(r)) };
}

describe("isBot / deviceOf", () => {
  it("drops obvious bots, tools and empty UAs", () => {
    for (const ua of [
      null,
      "",
      "Googlebot/2.1 (+http://www.google.com/bot.html)",
      "facebookexternalhit/1.1",
      "curl/8.4.0",
      "python-requests/2.31",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/130.0 Safari/537.36",
      "Mozilla/5.0 (compatible; AhrefsBot/7.0)",
    ])
      expect(isBot(ua)).toBe(true);
    expect(isBot(CHROME)).toBe(false);
    expect(isBot(IPHONE)).toBe(false);
  });
  it("buckets devices", () => {
    expect(deviceOf(CHROME)).toBe("desktop");
    expect(deviceOf(IPHONE)).toBe("mobile");
    expect(deviceOf(IPAD)).toBe("tablet");
    expect(deviceOf("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36")).toBe("mobile");
  });
});

describe("cleaning", () => {
  it("keeps public paths only, without query or trailing slash", () => {
    expect(cleanPath("/notes/a-b?x=1#y")).toBe("/notes/a-b");
    expect(cleanPath("/notes/")).toBe("/notes");
    expect(cleanPath("/")).toBe("/");
    for (const bad of ["/dashboard", "/dashboard/leads", "/login", "/api/track", "//evil.com", "notes", 42, "/<script>"])
      expect(cleanPath(bad)).toBeNull();
  });
  it("keeps only the referrer host and drops our own site", () => {
    expect(referrerHost("https://www.facebook.com/groups/123?ref=x", "biz.aixmoment.com")).toBe("facebook.com");
    expect(referrerHost("https://biz.aixmoment.com/notes", "biz.aixmoment.com")).toBeNull();
    expect(referrerHost("javascript:alert(1)")).toBeNull();
    expect(referrerHost("not a url")).toBeNull();
  });
  it("normalizes utm values", () => {
    expect(cleanUtm(" Facebook ")).toBe("facebook");
    expect(cleanUtm("w1p2")).toBe("w1p2");
    expect(cleanUtm("a b")).toBeNull();
    expect(cleanUtm(undefined)).toBeNull();
  });
});

describe("dates", () => {
  it("uses Taipei day (UTC+8)", () => {
    expect(taipeiDay(new Date("2026-11-29T15:59:00Z"))).toBe("2026-11-29");
    expect(taipeiDay(new Date("2026-11-29T16:00:00Z"))).toBe("2026-11-30");
  });
  it("weeks run Monday to Sunday in Taipei", () => {
    // 2026-11-29 is a Sunday.
    expect(weekRange(new Date("2026-11-29T03:00:00Z"))).toEqual({ from: "2026-11-23", to: "2026-11-29" });
    expect(weekRange(new Date("2026-11-29T03:00:00Z"), -1)).toEqual({ from: "2026-11-16", to: "2026-11-22" });
    // Sunday 23:30 UTC = Monday 07:30 Taipei → next week.
    expect(weekRange(new Date("2026-11-29T23:30:00Z"))).toEqual({ from: "2026-11-30", to: "2026-12-06" });
  });
});

describe("recordPageView", () => {
  it("stores cleaned fields and a daily hash, never the IP", async () => {
    const store = fakeStore();
    const out = await recordPageView(
      { path: "/notes/x?utm_source=fb", referrer: "https://m.facebook.com/a", utm_source: "Facebook", utm_campaign: "w1p1" },
      { ip: "203.0.113.9", ua: IPHONE },
      store,
      new Date("2026-11-29T03:00:00Z"),
    );
    expect(out).toBe("recorded");
    const row = store.rows[0];
    expect(row).toMatchObject({ day: "2026-11-29", path: "/notes/x", referrerHost: "m.facebook.com", utmSource: "facebook", utmCampaign: "w1p1", device: "mobile" });
    expect(JSON.stringify(row)).not.toContain("203.0.113.9");
    expect(row.visitorHash).toBe(visitorHash("salt-2026-11-29", "203.0.113.9", IPHONE));
  });
  it("same person gets a different hash on another day", async () => {
    const store = fakeStore();
    const ctx = { ip: "203.0.113.9", ua: CHROME };
    await recordPageView({ path: "/" }, ctx, store, new Date("2026-11-29T03:00:00Z"));
    await recordPageView({ path: "/" }, ctx, store, new Date("2026-11-30T03:00:00Z"));
    expect(store.rows[0].visitorHash).not.toBe(store.rows[1].visitorHash);
  });
  it("skips bots and private paths", async () => {
    const store = fakeStore();
    expect(await recordPageView({ path: "/" }, { ip: "1.1.1.1", ua: "Googlebot/2.1" }, store)).toBe("bot");
    expect(await recordPageView({ path: "/dashboard" }, { ip: "1.1.1.1", ua: CHROME }, store)).toBe("ignored");
    expect(store.rows).toHaveLength(0);
  });
});

describe("rate limit", () => {
  it("records up to the limit per IP per minute, then stops writing", async () => {
    const store = fakeStore();
    const limiter = new MinuteLimiter(3);
    const t = new Date("2026-11-29T03:00:10Z");
    const ctx = { ip: "198.51.100.7", ua: CHROME };
    const outs = [];
    for (let i = 0; i < 5; i++) outs.push(await recordPageView({ path: "/" }, ctx, store, t, limiter));
    expect(outs).toEqual(["recorded", "recorded", "recorded", "limited", "limited"]);
    expect(store.rows).toHaveLength(3);
    // 換一個 UA 也算同一個 IP，不能繞過
    expect(await recordPageView({ path: "/" }, { ip: "198.51.100.7", ua: IPHONE }, store, t, limiter)).toBe("limited");
    // 別的 IP 不受影響
    expect(await recordPageView({ path: "/" }, { ip: "198.51.100.8", ua: CHROME }, store, t, limiter)).toBe("recorded");
    // 下一分鐘重新計算
    expect(await recordPageView({ path: "/" }, ctx, store, new Date("2026-11-29T03:01:00Z"), limiter)).toBe("recorded");
  });
  it("keys on a salted hash, never the raw IP", () => {
    const limiter = new MinuteLimiter(2);
    const key = rateKey("salt-x", "198.51.100.7");
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(key).not.toContain("198.51.100.7");
    expect(rateKey("salt-y", "198.51.100.7")).not.toBe(key);
    expect(limiter.hit(key)).toBe(true);
    expect(limiter.size).toBe(1);
  });
  it("default limit is 60 per minute", () => {
    expect(TRACK_LIMIT_PER_MINUTE).toBe(60);
  });
});

describe("retention", () => {
  it("keeps 13 months, clamping month ends", () => {
    expect(PAGE_VIEW_RETENTION_MONTHS).toBe(13);
    expect(retentionCutoff(new Date("2026-11-29T03:00:00Z"))).toBe("2025-10-29");
    // 台北已是 2026-03-31（UTC 還在 30 日）→ 13 個月前的 2025-02 沒有 31 日
    expect(retentionCutoff(new Date("2026-03-30T17:00:00Z"))).toBe("2025-02-28");
    expect(retentionCutoff(new Date("2026-01-15T00:00:00Z"), 1)).toBe("2025-12-15");
  });
  it("purgeTraffic deletes old page views and every salt except today's", async () => {
    const db = {
      pageView: { deleteMany: jest.fn(async () => ({ count: 4 })) },
      trafficSalt: { deleteMany: jest.fn(async () => ({ count: 1 })) },
    };
    const r = await purgeTraffic(db, new Date("2026-11-29T03:00:00Z"));
    expect(r).toEqual({ pageViews: 4, salts: 1 });
    expect(db.pageView.deleteMany).toHaveBeenCalledWith({ where: { day: { lt: "2025-10-29" } } });
    expect(db.trafficSalt.deleteMany).toHaveBeenCalledWith({ where: { day: { not: "2026-11-29" } } });
  });
});

describe("summarizeWeek", () => {
  const range = { from: "2026-11-23", to: "2026-11-29" };
  const v = (day: string, path: string, visitorHash: string, referrerHost: string | null = null, utmSource: string | null = null) =>
    ({ day, path, visitorHash, referrerHost, utmSource, device: "desktop" as const });
  it("counts daily unique visitors, top pages, sources and note inquiries", () => {
    const s = summarizeWeek(
      range,
      [
        v("2026-11-23", "/", "a"),
        v("2026-11-23", "/notes/x", "a", "facebook.com", "facebook"),
        v("2026-11-23", "/notes/x", "b", "google.com"),
        v("2026-11-24", "/", "a"),
      ],
      [{ noteSlug: "x", landingPath: "/" }, { noteSlug: null, landingPath: "/notes/y" }, { noteSlug: null, landingPath: "/" }],
    );
    expect(s.pageviews).toBe(4);
    expect(s.visitors).toBe(3); // 2 on Mon + 1 on Tue
    expect(s.daily).toHaveLength(7);
    expect(s.daily[0]).toEqual({ day: "2026-11-23", pageviews: 3, visitors: 2 });
    expect(s.topPages).toContainEqual({ key: "/notes/x", count: 2 });
    expect(s.referrers.map((r) => r.key)).toContain("facebook.com");
    expect(s.utmSources).toEqual([{ key: "facebook", count: 1 }]);
    expect(s.noteViews).toBe(2);
    expect(s.inquiries).toBe(3);
    expect(s.inquiriesFromNotes).toBe(2);
  });
});

describe("routes", () => {
  const OLD = process.env.INTAKE_API_TOKEN;
  beforeAll(() => {
    process.env.INTAKE_API_TOKEN = "test-token-0123456789abcdef";
  });
  afterAll(() => {
    process.env.INTAKE_API_TOKEN = OLD;
  });

  it("GET /api/traffic/weekly rejects a wrong token and no session", async () => {
    const bad = await GET(new NextRequest("http://x/api/traffic/weekly", { headers: { authorization: "Bearer nope" } }));
    expect(bad.status).toBe(401);
    const none = await GET(new NextRequest("http://x/api/traffic/weekly"));
    expect(none.status).toBe(401);
  });

  it("GET /api/traffic/weekly returns this and last week with the token", async () => {
    db.pageView.findMany.mockResolvedValue([]);
    db.inquiry.findMany.mockResolvedValue([]);
    const res = await GET(new NextRequest("http://x/api/traffic/weekly", { headers: { authorization: "Bearer test-token-0123456789abcdef" } }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.thisWeek).toMatchObject({ pageviews: 0, visitors: 0, inquiriesFromNotes: 0 });
    expect(body.lastWeek.daily).toHaveLength(7);
  });

  it("POST /api/track always answers 204 and records real browsers", async () => {
    db.trafficSalt.upsert.mockResolvedValue({ day: "d", salt: "s" });
    db.trafficSalt.deleteMany.mockResolvedValue({ count: 0 });
    db.pageView.create.mockResolvedValue({});
    const res = await TRACK(
      new NextRequest("http://x/api/track", { method: "POST", body: JSON.stringify({ path: "/notes" }), headers: { "user-agent": CHROME, "x-forwarded-for": "198.51.100.7" } }),
    );
    expect(res.status).toBe(204);
    expect(db.pageView.create).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(db.pageView.create.mock.calls[0][0])).not.toContain("198.51.100.7");
    const junk = await TRACK(new NextRequest("http://x/api/track", { method: "POST", body: "{not json", headers: { "user-agent": CHROME } }));
    expect(junk.status).toBe(204);
  });
});
