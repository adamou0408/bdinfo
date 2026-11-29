// POST：公開的網站詢問表單（不需登入）。
// GET：給 AI 拉詢問，需要 Authorization: Bearer <INTAKE_API_TOKEN>。說明見 docs/handoff/inquiry.md

import { NextRequest, NextResponse } from "next/server";
import { isIntakeAuthorized } from "@/lib/intake-auth";
import { clientIp, listInquiries, submitInquiry } from "@/services/inquiry";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  try {
    const out = await submitInquiry(body, clientIp(request.headers));
    if (out.ok) return NextResponse.json({ ok: true }, { status: 201 });
    if (out.status === 400) return NextResponse.json({ error: "Validation error", errors: out.errors }, { status: 400 });
    return NextResponse.json({ error: out.error }, { status: 429 });
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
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
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit") ?? 50) || 50, 1), 200);
  try {
    const data = await listInquiries(s, limit);
    return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
