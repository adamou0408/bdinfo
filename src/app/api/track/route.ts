// POST：公開頁面送的 pageview（不需登入、不設 cookie）。說明見 docs/handoff/owned-traffic.md
// 一律回 204，不讓呼叫端從回應分辨有沒有被記錄。

import { NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/services/inquiry";
import { recordPageView } from "@/services/traffic";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const text = await request.text();
    if (text.length > 2000) return new NextResponse(null, { status: 204 });
    const body = JSON.parse(text);
    await recordPageView(body ?? {}, { ip: clientIp(request.headers), ua: request.headers.get("user-agent") });
  } catch (err) {
    if (!(err instanceof SyntaxError)) console.error("POST /api/track error:", err);
  }
  return new NextResponse(null, { status: 204 });
}
