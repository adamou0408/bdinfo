// 第一方流量統計：公開頁面送 pageview → 這裡清理、算當日訪客雜湊、寫進 page_views。
// 不放 cookie、不存 IP 原值、不載入第三方腳本。說明見 docs/handoff/owned-traffic.md。
//
// 不重複訪客：SHA-256(當日隨機鹽 + IP + User-Agent)。鹽存在 traffic_salts，每天一組，
// 寫入時刪掉舊的，所以隔天以後連我們自己也算不回同一個人，只能算「當日不重複」。
// 一週訪客 = 每天的不重複訪客加總（同一人跨日會被算多次，這是刻意的取捨）。

import crypto from "crypto";
import prisma from "@/lib/prisma";
import { SITE_URL } from "@/content/site";
import { PRIMARY_SITE } from "@/lib/sites";

// ── 清理與分類（純函式，可測）──────────────────────────────────────

/** 明顯的機器人、預覽抓取、監控與命令列工具。空 UA 也當機器人。 */
const BOT_UA =
  /bot|crawl|spider|slurp|archiver|facebookexternalhit|embedly|preview|headless|phantom|puppeteer|playwright|selenium|lighthouse|pagespeed|pingdom|uptime|monitor|statuscake|python|curl|wget|httpclient|okhttp|axios|node-fetch|undici|go-http|java\/|libwww|scrapy|feedfetcher|rss/i;

export function isBot(ua: string | null | undefined): boolean {
  if (!ua || ua.trim().length < 10) return true;
  return BOT_UA.test(ua);
}

export type Device = "mobile" | "tablet" | "desktop";

export function deviceOf(ua: string): Device {
  if (/ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android|windows phone|line\//i.test(ua)) return "mobile";
  return "desktop";
}

/** 只統計公開頁面；後台、登入、API 不算。 */
const EXCLUDED_PATH = /^\/(dashboard|login|api|_next)(\/|$)/;

export function cleanPath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let p = raw.trim();
  if (!p.startsWith("/") || p.startsWith("//")) return null;
  p = p.split(/[?#]/)[0];
  if (p.length > 1) p = p.replace(/\/+$/, "");
  if (p.length > 200 || !/^[\w\-./%~]*$/.test(p)) return null;
  if (EXCLUDED_PATH.test(p)) return null;
  return p || "/";
}

const SITE_HOST = (() => {
  try {
    return new URL(SITE_URL).hostname;
  } catch {
    return "biz.aixmoment.com";
  }
})();

/** 只留網域，不留路徑與參數；站內跳轉不算來源。 */
export function referrerHost(raw: unknown, siteHost: string = SITE_HOST): string | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    if (!host || host === siteHost || host === "localhost" || host === "127.0.0.1") return null;
    return host.slice(0, 100);
  } catch {
    return null;
  }
}

/** utm 值：小寫、只留英數與 -_.，最多 50 字；不符合就丟掉。 */
export function cleanUtm(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const v = raw.trim().toLowerCase().slice(0, 50);
  return /^[a-z0-9\-_.]+$/.test(v) ? v : null;
}

/** 台北時間（UTC+8，無日光節約）的日期字串。 */
export function taipeiDay(d: Date): string {
  return new Date(d.getTime() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 台北時間的週一到週日。offset 0 = 本週、-1 = 上週。 */
export function weekRange(now: Date, offset = 0): { from: string; to: string } {
  const today = taipeiDay(now);
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0 = 週日
  const monday = addDays(today, -((dow + 6) % 7) + offset * 7);
  return { from: monday, to: addDays(monday, 6) };
}

/** 台北某日 00:00 的 UTC 時刻。 */
function taipeiStart(day: string): Date {
  return new Date(new Date(`${day}T00:00:00Z`).getTime() - 8 * 3600 * 1000);
}

export function visitorHash(salt: string, ip: string, ua: string): string {
  return crypto.createHash("sha256").update(`${salt}|${ip}|${ua}`).digest("hex");
}

// ── 寫入 ───────────────────────────────────────────────────────

export interface PageViewInput {
  path: unknown;
  /** 沒有 Origin 時才看這個；有 Origin 時以 Origin 為準（見 /api/track）。 */
  site?: unknown;
  referrer?: unknown;
  utm_source?: unknown;
  utm_campaign?: unknown;
}

export interface PageViewRow {
  day: string;
  /** 哪個網站（主機名，白名單內），例如 biz.aixmoment.com。 */
  site: string;
  path: string;
  referrerHost: string | null;
  utmSource: string | null;
  utmCampaign: string | null;
  device: Device;
  visitorHash: string;
}

export interface TrafficStore {
  /** 取今天的鹽（沒有就建立），並刪掉其他日子的鹽。 */
  saltFor(day: string): Promise<string>;
  insert(row: PageViewRow): Promise<void>;
}

export type TrackOutcome = "recorded" | "bot" | "ignored" | "limited";

// ── 頻率上限 ───────────────────────────────────────────────────
// 同一來源（IP 雜湊）每分鐘最多記 TRACK_LIMIT_PER_MINUTE 筆，超過的照樣回 204 但不寫入。
// 只放在記憶體：key = SHA-256(當日鹽 | IP)，不含 IP 原值，每分鐘整批換新。
// 多台機器時各算各的（上限會變寬鬆），對擋灌假資料已足夠。

export const TRACK_LIMIT_PER_MINUTE = 60;

export class MinuteLimiter {
  private minute = -1;
  private counts = new Map<string, number>();
  constructor(private readonly limit: number = TRACK_LIMIT_PER_MINUTE) {}
  /** 記一次；回傳這次是否還在上限內。 */
  hit(key: string, now: Date = new Date()): boolean {
    const m = Math.floor(now.getTime() / 60000);
    if (m !== this.minute) {
      this.minute = m;
      this.counts.clear();
    }
    const n = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, n);
    return n <= this.limit;
  }
  /** 目前這一分鐘記住的來源數（測試用）。 */
  get size(): number {
    return this.counts.size;
  }
}

export const trackLimiter = new MinuteLimiter();

export function rateKey(salt: string, ip: string): string {
  return crypto.createHash("sha256").update(`rate|${salt}|${ip}`).digest("hex");
}

export async function recordPageView(
  body: PageViewInput,
  ctx: { ip: string | null; ua: string | null; site?: string },
  store: TrafficStore = prismaTrafficStore,
  now: Date = new Date(),
  limiter: MinuteLimiter = trackLimiter,
): Promise<TrackOutcome> {
  if (isBot(ctx.ua)) return "bot";
  const path = cleanPath(body?.path);
  if (!path) return "ignored";
  const ua = ctx.ua as string;
  const day = taipeiDay(now);
  const salt = await store.saltFor(day);
  if (!limiter.hit(rateKey(salt, ctx.ip ?? ""), now)) return "limited";
  const site = ctx.site ?? PRIMARY_SITE;
  await store.insert({
    day,
    site,
    path,
    // 從自己網站內跳轉的不算來源；biz 以外的網站用它自己的主機名比對。
    referrerHost: referrerHost(body.referrer, site === PRIMARY_SITE ? SITE_HOST : site),
    utmSource: cleanUtm(body.utm_source),
    utmCampaign: cleanUtm(body.utm_campaign),
    device: deviceOf(ua),
    visitorHash: visitorHash(salt, ctx.ip ?? "", ua),
  });
  return "recorded";
}

// ── 保留期 ─────────────────────────────────────────────────────
// page_views 保留 PAGE_VIEW_RETENTION_MONTHS 個月（隱私頁 /privacy#traffic 寫的期限），
// 在每日清除排程（scheduler.scheduleDataExpiry，03:00）刪掉；traffic_salts 只留當天。

import { PAGE_VIEW_RETENTION_MONTHS } from "@/lib/traffic-retention";
export { PAGE_VIEW_RETENTION_MONTHS };

/** 保留的第一天（台北日期）：今天往前推 N 個月的同一天；月底不存在時取該月最後一天。 */
export function retentionCutoff(now: Date, months: number = PAGE_VIEW_RETENTION_MONTHS): string {
  const [y, m, d] = taipeiDay(now).split("-").map(Number);
  const total = y * 12 + (m - 1) - months;
  const ty = Math.floor(total / 12);
  const tm = total % 12; // 0-based
  const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
  return `${ty}-${String(tm + 1).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

export interface TrafficPurgeDb {
  pageView: { deleteMany(args: { where: { day: { lt: string } } }): Promise<{ count: number }> };
  trafficSalt: { deleteMany(args: { where: { day: { not: string } } }): Promise<{ count: number }> };
}

export async function purgeTraffic(db: TrafficPurgeDb, now: Date = new Date()) {
  const views = await db.pageView.deleteMany({ where: { day: { lt: retentionCutoff(now) } } });
  const salts = await db.trafficSalt.deleteMany({ where: { day: { not: taipeiDay(now) } } });
  return { pageViews: views.count, salts: salts.count };
}

let cachedSalt: { day: string; salt: string } | null = null;

export const prismaTrafficStore: TrafficStore = {
  async saltFor(day) {
    if (cachedSalt?.day === day) return cachedSalt.salt;
    // 多台同時建立時，以先寫入的為準（upsert 不覆蓋既有值）。
    const row = await prisma.trafficSalt.upsert({
      where: { day },
      update: {},
      create: { day, salt: crypto.randomBytes(32).toString("hex") },
    });
    await prisma.trafficSalt.deleteMany({ where: { day: { not: day } } });
    cachedSalt = { day, salt: row.salt };
    return row.salt;
  },
  async insert(row) {
    await prisma.pageView.create({ data: row });
  },
};

// ── 週報 ───────────────────────────────────────────────────────

export interface Count {
  key: string;
  count: number;
}

export interface WeekStats {
  from: string;
  to: string;
  pageviews: number;
  /** 每天不重複訪客的加總。 */
  visitors: number;
  /** 每天的瀏覽數與不重複訪客。 */
  daily: { day: string; pageviews: number; visitors: number }[];
  topPages: Count[];
  /** 外部來源網域；沒有 referrer 的算「直接進站」。 */
  referrers: Count[];
  utmSources: Count[];
  devices: Count[];
  noteViews: number;
  inquiries: number;
  /** 這次瀏覽讀過文章、或從文章頁進站後送出的詢問。 */
  inquiriesFromNotes: number;
  /** 依網站分組（瀏覽數多的在前）；只列這週有瀏覽或詢問的網站。 */
  sites: SiteWeek[];
}

export interface SiteWeek {
  site: string;
  pageviews: number;
  /** 每天不重複訪客的加總（同一人逛兩個網站會各算一次）。 */
  visitors: number;
  topPages: Count[];
  referrers: Count[];
  inquiries: number;
}

export const DIRECT = "（直接進站）";

const top = (m: Map<string, number>, n: number): Count[] =>
  Array.from(m.entries())
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
    .slice(0, n);

const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

/** 純函式：把一週的原始資料彙整成數字。 */
export function summarizeWeek(
  range: { from: string; to: string },
  views: (Pick<PageViewRow, "day" | "path" | "referrerHost" | "utmSource" | "device" | "visitorHash"> & { site?: string })[],
  inquiries: { noteSlug: string | null; landingPath: string | null; sourceSite?: string | null }[],
  limit = 10,
): WeekStats {
  const pages = new Map<string, number>();
  const refs = new Map<string, number>();
  const utms = new Map<string, number>();
  const devices = new Map<string, number>();
  const perDay = new Map<string, { pv: number; v: Set<string> }>();
  let noteViews = 0;
  for (const v of views) {
    const isPrimary = !v.site || v.site === PRIMARY_SITE;
    // 總表的熱門頁面：biz 的維持原路徑，其他網站前面加網域，才不會把各站的「/」加在一起。
    bump(pages, isPrimary ? v.path : `${v.site}${v.path}`);
    bump(refs, v.referrerHost ?? DIRECT);
    if (v.utmSource) bump(utms, v.utmSource);
    bump(devices, v.device);
    if (isPrimary && v.path.startsWith("/notes/")) noteViews++;
    const d = perDay.get(v.day) ?? { pv: 0, v: new Set<string>() };
    d.pv++;
    d.v.add(v.visitorHash);
    perDay.set(v.day, d);
  }
  const daily: WeekStats["daily"] = [];
  for (let day = range.from; day <= range.to; day = addDays(day, 1)) {
    const d = perDay.get(day);
    daily.push({ day, pageviews: d?.pv ?? 0, visitors: d?.v.size ?? 0 });
  }
  return {
    ...range,
    pageviews: views.length,
    visitors: daily.reduce((s, d) => s + d.visitors, 0),
    daily,
    topPages: top(pages, limit),
    referrers: top(refs, limit),
    utmSources: top(utms, limit),
    devices: top(devices, 3),
    noteViews,
    inquiries: inquiries.length,
    inquiriesFromNotes: inquiries.filter((i) => i.noteSlug || i.landingPath?.startsWith("/notes/")).length,
    sites: summarizeSites(views, inquiries, limit),
  };
}

/** 純函式：依網站分組。舊資料沒有 site 的算 biz。 */
export function summarizeSites(
  views: (Pick<PageViewRow, "day" | "path" | "referrerHost" | "visitorHash"> & { site?: string })[],
  inquiries: { sourceSite?: string | null }[],
  limit = 10,
): SiteWeek[] {
  const by = new Map<
    string,
    { pv: number; pages: Map<string, number>; refs: Map<string, number>; days: Map<string, Set<string>>; inq: number }
  >();
  const get = (site: string) => {
    let g = by.get(site);
    if (!g) {
      g = { pv: 0, pages: new Map(), refs: new Map(), days: new Map(), inq: 0 };
      by.set(site, g);
    }
    return g;
  };
  for (const v of views) {
    const g = get(v.site || PRIMARY_SITE);
    g.pv++;
    bump(g.pages, v.path);
    bump(g.refs, v.referrerHost ?? DIRECT);
    const d = g.days.get(v.day) ?? new Set<string>();
    d.add(v.visitorHash);
    g.days.set(v.day, d);
  }
  for (const i of inquiries) get(i.sourceSite || PRIMARY_SITE).inq++;
  return Array.from(by.entries())
    .map(([site, g]) => ({
      site,
      pageviews: g.pv,
      visitors: Array.from(g.days.values()).reduce((s, d) => s + d.size, 0),
      topPages: top(g.pages, limit),
      referrers: top(g.refs, limit),
      inquiries: g.inq,
    }))
    .sort((a, b) => b.pageviews - a.pageviews || b.inquiries - a.inquiries || a.site.localeCompare(b.site));
}

export async function weekStats(range: { from: string; to: string }): Promise<WeekStats> {
  const [views, inquiries] = await Promise.all([
    prisma.pageView.findMany({
      where: { day: { gte: range.from, lte: range.to } },
      select: { day: true, site: true, path: true, referrerHost: true, utmSource: true, device: true, visitorHash: true },
    }),
    prisma.inquiry.findMany({
      where: { createdAt: { gte: taipeiStart(range.from), lt: taipeiStart(addDays(range.to, 1)) } },
      select: { noteSlug: true, landingPath: true, sourceSite: true },
    }),
  ]);
  return summarizeWeek(range, views as PageViewRow[], inquiries);
}

export async function weeklyReport(now: Date = new Date()) {
  const thisWeek = weekRange(now, 0);
  const lastWeek = weekRange(now, -1);
  const [cur, prev] = await Promise.all([weekStats(thisWeek), weekStats(lastWeek)]);
  return {
    generatedAt: now.toISOString(),
    timezone: "Asia/Taipei",
    note: "visitors = 每天不重複訪客加總（訪客雜湊每天換，不跨日追蹤）；已排除明顯的機器人。sites = 依網站分組（各網站用 /t.js 送來）。",
    thisWeek: cur,
    lastWeek: prev,
  };
}
