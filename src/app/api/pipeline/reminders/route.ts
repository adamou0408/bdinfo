// Spec: specs/market-development-tool/spec.md — US-MD-003
// Task: specs/market-development-tool/tasks.md — Task 7

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import prisma from "@/lib/prisma";
import { followUpWhere, FOLLOW_UP_DAYS } from "@/lib/lead-rules";

export async function GET(request: NextRequest) {
  const { error } = await requireAuth(["admin", "market_developer"]);
  if (error) return error;

  const raw = parseInt(request.nextUrl.searchParams.get("days_inactive") || String(FOLLOW_UP_DAYS), 10);
  const daysInactive = Number.isFinite(raw) ? Math.max(1, raw) : FOLLOW_UP_DAYS;

  const leads = await prisma.lead.findMany({
    where: followUpWhere(new Date(), daysInactive),
    omit: { contactInfo: true },
    orderBy: { lastInteractionAt: "asc" },
  });

  return NextResponse.json(leads);
}
