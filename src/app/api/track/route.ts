// POST：公開頁面送的 pageview（不需登入、不設 cookie）。說明見 docs/handoff/owned-traffic.md
// 其他網站（白名單，src/lib/sites.ts）用 /t.js 跨站送來，說明見 docs/handoff/shared-intake.md。
// 一律回 204，不讓呼叫端從回應分辨有沒有被記錄；不在白名單的 Origin 不記錄、也不給 CORS 標頭。

import { NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/services/inquiry";
import { recordPageView } from "@/services/traffic";
import { PRIMARY_SITE, checkOrigin, corsHeaders, normalizeSite } from "@/lib/sites";

export const dynamic = "force-dynamic";

export async function OPTIONS(request: NextRequest) {
  const check = checkOrigin(request.headers.get("origin"), request.headers.get("host"));
  return new NextResponse(null, { status: 204, headers: corsHeaders(check) });
}

export async function POST(request: NextRequest) {
  const check = checkOrigin(request.headers.get("origin"), request.headers.get("host"));
  const headers = corsHeaders(check);
  if (check.kind === "blocked") return new NextResponse(null, { status: 204, headers });
  try {
    const text = await request.text();
    if (text.length > 2000) return new NextResponse(null, { status: 204, headers });
    const body = JSON.parse(text) ?? {};
    // 有 Origin 時以 Origin 為準；沒有 Origin（伺服器端送）才看 body.site。
    const site = check.kind === "none" ? normalizeSite(body.site) ?? PRIMARY_SITE : check.site;
    await recordPageView(body, { ip: clientIp(request.headers), ua: request.headers.get("user-agent"), site });
  } catch (err) {
    if (!(err instanceof SyntaxError)) console.error("POST /api/track error:", err);
  }
  return new NextResponse(null, { status: 204, headers });
}
