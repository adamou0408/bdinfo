// 公司共用層（docs/handoff/shared-intake.md）：哪些網站可以把流量與詢問送到 biz。
// 白名單從環境變數 INTAKE_SITES 讀（逗號分隔的網域），沒設就用 DEFAULT_SITES。
// CORS 只回應白名單裡、https、且是 aixmoment.com 或其子網域的 Origin；逐一比對後原樣回傳，不回 *。

export const PRIMARY_SITE = "biz.aixmoment.com";
export const COMPANY_DOMAIN = "aixmoment.com";

export const DEFAULT_SITES = [
  "aixmoment.com",
  "biz.aixmoment.com",
  "estate.aixmoment.com",
  "parking.aixmoment.com",
  "emo.aixmoment.com",
  "tuan.aixmoment.com",
];

const HOST_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;

/** 公司網域本身或它的子網域。 */
export function isCompanyHost(host: string): boolean {
  return host === COMPANY_DOMAIN || host.endsWith(`.${COMPANY_DOMAIN}`);
}

/** 白名單；只收公司網域底下的合法主機名，www. 一律視為同一站。 */
export function allowedSites(env: string | undefined = process.env.INTAKE_SITES): string[] {
  const raw = env && env.trim() ? env.split(",") : DEFAULT_SITES;
  const out = new Set<string>();
  for (const s of raw) {
    const h = s.trim().toLowerCase().replace(/^www\./, "");
    if (HOST_RE.test(h) && isCompanyHost(h)) out.add(h);
  }
  out.add(PRIMARY_SITE);
  return Array.from(out);
}

/** 網站代號（主機名）在白名單裡就回傳正規化後的值，否則 null。 */
export function normalizeSite(raw: unknown, sites: string[] = allowedSites()): string | null {
  if (typeof raw !== "string") return null;
  const h = raw.trim().toLowerCase().replace(/^www\./, "");
  return sites.includes(h) ? h : null;
}

/**
 * Origin 標頭 → 白名單裡的網站。必須完全是 `https://<host>`（無埠號、無路徑、無帳密），
 * 而且 host 是公司網域並在白名單裡。不符合就回 null。
 */
export function siteFromOrigin(origin: string | null | undefined, sites: string[] = allowedSites()): string | null {
  if (!origin) return null;
  let u: URL;
  try {
    u = new URL(origin);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.port || u.username || u.password) return null;
  if (origin !== `https://${u.hostname}`) return null; // 拒絕路徑、大小寫變形等
  const host = u.hostname;
  if (!isCompanyHost(host)) return null;
  return normalizeSite(host, sites);
}

export type OriginCheck =
  /** 沒有 Origin（伺服器對伺服器、舊瀏覽器）：不給 CORS 標頭，網站代號由 body 決定。 */
  | { kind: "none" }
  /** 和 biz 自己同源（含本機開發）。 */
  | { kind: "same"; site: string }
  /** 白名單裡的其他網站：回 CORS 標頭。 */
  | { kind: "allowed"; site: string; origin: string }
  /** 不在白名單：擋掉。 */
  | { kind: "blocked" };

/** 判斷這個請求的 Origin。`host` 是請求本身的 Host 標頭，用來認出同源（本機開發的 localhost:3000）。 */
export function checkOrigin(
  origin: string | null,
  host: string | null,
  sites: string[] = allowedSites(),
): OriginCheck {
  if (!origin) return { kind: "none" };
  const site = siteFromOrigin(origin, sites);
  if (site === PRIMARY_SITE) return { kind: "same", site };
  if (site) return { kind: "allowed", site, origin };
  if (host) {
    try {
      const u = new URL(origin);
      if (u.host === host && (u.protocol === "https:" || u.hostname === "localhost" || u.hostname === "127.0.0.1")) {
        return { kind: "same", site: PRIMARY_SITE };
      }
    } catch {
      /* fall through */
    }
  }
  return { kind: "blocked" };
}

/** 給允許的跨站請求用的 CORS 標頭；其他情況只回 Vary，避免快取混用。 */
export function corsHeaders(check: OriginCheck, methods = "POST, OPTIONS"): Record<string, string> {
  const h: Record<string, string> = { Vary: "Origin" };
  if (check.kind === "allowed") {
    h["Access-Control-Allow-Origin"] = check.origin;
    h["Access-Control-Allow-Methods"] = methods;
    h["Access-Control-Allow-Headers"] = "Content-Type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}
