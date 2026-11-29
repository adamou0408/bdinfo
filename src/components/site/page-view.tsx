"use client";

// 第一方 pageview：每次換頁送一次 /api/track（路徑、referrer、utm）。不放 cookie。
// 瀏覽器開了「不要追蹤」（DNT／GPC）就不送。
// 同時在 sessionStorage 記下這次瀏覽的進站頁、來源與最後讀過的文章，
// 只在使用者送出詢問表單時一起送出（關掉分頁就消失）。

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export const ATTR_KEY = "bd_attr";

export interface Attribution {
  landingPath?: string;
  referrer?: string;
  utmSource?: string;
  utmCampaign?: string;
  noteSlug?: string;
}

export function readAttribution(): Attribution {
  try {
    return JSON.parse(sessionStorage.getItem(ATTR_KEY) || "{}") as Attribution;
  } catch {
    return {};
  }
}

function optedOut(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack === "1" || n.globalPrivacyControl === true;
}

export function PageViewBeacon() {
  const pathname = usePathname();
  // 同一頁只送一次（開發模式的 Strict Mode 會把 effect 跑兩次）。
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastSent.current === pathname) return;
    lastSent.current = pathname;
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || undefined;
    const utmCampaign = params.get("utm_campaign") || undefined;
    // 站內換頁時 document.referrer 不會變，只在第一頁送。
    let referrer: string | undefined;

    try {
      const attr = readAttribution();
      const first = !attr.landingPath;
      if (first) {
        attr.landingPath = pathname;
        referrer = document.referrer || undefined;
        attr.referrer = referrer;
      }
      if (utmSource) attr.utmSource = utmSource;
      if (utmCampaign) attr.utmCampaign = utmCampaign;
      const m = /^\/notes\/([^/]+)$/.exec(pathname);
      if (m) attr.noteSlug = decodeURIComponent(m[1]);
      sessionStorage.setItem(ATTR_KEY, JSON.stringify(attr));
    } catch {
      referrer = document.referrer || undefined;
    }

    if (optedOut()) return;
    const body = JSON.stringify({ path: pathname, referrer, utm_source: utmSource, utm_campaign: utmCampaign });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }))) return;
    } catch {
      /* fall through */
    }
    fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  }, [pathname]);

  return null;
}
