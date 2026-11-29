// AI 回信後把詢問標成已處理，並記一筆互動（內容由請求帶入）。
// 需要 Authorization: Bearer <INTAKE_API_TOKEN>。

import { NextRequest, NextResponse } from "next/server";
import { isIntakeAuthorized } from "@/lib/intake-auth";
import { inquiryHandledSchema } from "@/lib/validations";
import { markInquiryHandled } from "@/services/inquiry";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  if (!isIntakeAuthorized(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = inquiryHandledSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation error", issues: parsed.error.issues }, { status: 400 });
  }
  try {
    const out = await markInquiryHandled(params.id, parsed.data);
    if (!out.ok) return NextResponse.json({ error: out.error }, { status: out.status });
    return NextResponse.json({ ok: true, interactionId: out.interactionId });
  } catch (err) {
    console.error("POST /api/inquiries/[id]/handled error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
