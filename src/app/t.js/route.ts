// GET /t.js：給其他網站嵌入的流量腳本（docs/handoff/shared-intake.md）。
// 各網站只要加一行 <script src="https://biz.aixmoment.com/t.js" defer></script>。
// 不放 cookie、不讀 localStorage；瀏覽器開「不要追蹤」（DNT／GPC）就什麼都不送。
// 換頁（pushState／replaceState／popstate）各送一次，同一路徑連續不重送。
// 用 sendBeacon 送純文字（text/plain 不會觸發 CORS 預檢）；不支援時退回 fetch（不帶憑證）。

import { TRACKER_JS } from "@/lib/tracker-script";

export const dynamic = "force-static";

export function GET() {
  return new Response(TRACKER_JS, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Cross-Origin-Resource-Policy": "cross-origin",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
