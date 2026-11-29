// Spec: specs/market-development-tool/spec.md — CONFLICT-002 Resolution
// Task: specs/market-development-tool/tasks.md — Task 10

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";

/**
 * GET /api/privacy/data-request — Public endpoint.
 *
 * SECURITY: this endpoint is unauthenticated, so it must never return CRM
 * records (it previously returned every lead when `company` was omitted).
 * It only logs the request; the owner verifies the requester by email and
 * replies manually within the legal deadline (個資法 §13: 15 days).
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = z
      .object({ email: z.string().email(), company: z.string().max(200).optional() })
      .safeParse({
        email: searchParams.get("email") ?? undefined,
        company: searchParams.get("company") ?? undefined,
      });

    if (!parsed.success) {
      return NextResponse.json({ error: "請提供有效的 email" }, { status: 400 });
    }

    await logAudit({
      action: "privacy_data_request",
      resourceType: "lead",
      details: { email: parsed.data.email, company: parsed.data.company ?? null },
      ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({
      message: "查詢申請已收到。我們會先寄信到您提供的 email 確認身分，並於 15 天內回覆查詢結果。",
    });
  } catch (err) {
    console.error("GET /api/privacy/data-request error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
