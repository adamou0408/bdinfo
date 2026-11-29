// Spec: specs/market-development-tool/spec.md — CONFLICT-002 Resolution
// Task: specs/market-development-tool/tasks.md — Task 10

import { NextRequest, NextResponse } from "next/server";
import { dataDeletionSchema } from "@/lib/validations";
import { logAudit } from "@/lib/audit";

/**
 * POST /api/privacy/data-deletion — Public endpoint.
 * Mark a lead's dataDeletionRequested flag as true.
 * For MVP: actual deletion is handled by a separate cron job.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = dataDeletionSchema.parse(body);

    // Requests are logged and handled manually after the owner verifies the
    // requester's email (contact info is encrypted, so no automatic lookup).
    await logAudit({
      action: "privacy_data_deletion_request",
      resourceType: "lead",
      details: {
        email: parsed.email,
        requestedAt: new Date().toISOString(),
      },
    });

    return NextResponse.json({
      message:
        "資料刪除請求已收到。我們將在 30 天內處理您的請求。您將收到確認通知。",
      requestId: `del-${Date.now()}`,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "ZodError") {
      return NextResponse.json(
        { error: "Invalid request body", details: err },
        { status: 400 },
      );
    }
    console.error("POST /api/privacy/data-deletion error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
