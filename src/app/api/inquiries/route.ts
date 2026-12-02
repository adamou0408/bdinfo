// POST：公開的網站詢問表單（不需登入）。
// 其他網站（白名單，src/lib/sites.ts）可以跨站送，來源記在 source_site；說明見 docs/handoff/shared-intake.md。
// GET：給 AI 拉詢問，需要 Authorization: Bearer <INTAKE_API_TOKEN>。說明見 docs/handoff/inquiry.md

import { NextRequest, NextResponse } from "next/server";
import { isIntakeAuthorized } from "@/lib/intake-auth";
import { clientIp, listInquiries, submitInquiry } from "@/services/inquiry";
import { PRIMARY_SITE, checkOrigin, corsHeaders, normalizeSite } from "@/lib/sites";

export const dynamic = "force-dynamic";

export async function OPTIONS(request: NextRequest) {
  const check = checkOrigin(request.headers.get("origin"), request.headers.get("host"));
  return new NextResponse(null, { status: 204, headers: corsHeaders(check) });
}

export async function POST(request: NextRequest) {
  const check = checkOrigin(request.headers.get("origin"), request.headers.get("host"));
  const headers = corsHeaders(check);
  if (check.kind === "blocked") return NextResponse.json({ error: "Origin not allowed" }, { status: 403, headers });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400, headers });
  }
  // 有 Origin 以 Origin 為準；沒有 Origin（伺服器端轉送）才看 body.source_site。
  const sourceSite =
    check.kind === "none"
      ? normalizeSite((body as { source_site?: unknown } | null)?.source_site) ?? PRIMARY_SITE
      : check.site;
  try {
    const out = await submitInquiry(body, clientIp(request.headers), undefined, undefined, sourceSite);
    if (out.ok) return NextResponse.json({ ok: true }, { status: 201, headers });
    if (out.status === 400) return NextResponse.json({ error: "Validation error", errors: out.errors }, { status: 400, headers });
    return NextResponse.json({ error: out.error }, { status: 429, headers });
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500, headers });
  }
}

export async function GET(request: NextRequest) {
  if (!isIntakeAuthorized(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const s = request.nextUrl.searchParams.get("status") ?? "new";
  if (s !== "new" && s !== "handled" && s !== "all") {
    return NextResponse.json({ error: "status must be new | handled | all" }, { status: 400 });
  }
  const siteParam = request.nextUrl.searchParams.get("source_site");
  const sourceSite = siteParam ? normalizeSite(siteParam) : undefined;
  if (siteParam && !sourceSite) return NextResponse.json({ error: "unknown source_site" }, { status: 400 });
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit") ?? 50) || 50, 1), 200);
  try {
    const data = await listInquiries(s, limit, sourceSite ?? undefined);
    return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
