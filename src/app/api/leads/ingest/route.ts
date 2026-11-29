// Spec: specs/market-development-tool/spec.md — US-MD-001
// Manually trigger lead ingestion (the scheduler runs the same job daily at 02:00).

import { NextResponse } from "next/server";
import { requireAuth, getUserId } from "@/lib/auth-guard";
import { logAudit } from "@/lib/audit";
import { ingestLeads } from "@/services/lead-ingest";

export async function POST() {
  const { error, session } = await requireAuth(["admin", "market_developer"]);
  if (error) return error;

  const result = await ingestLeads();
  await logAudit({
    userId: getUserId(session!),
    action: "leads.ingest",
    resourceType: "lead",
    details: result,
  });
  return NextResponse.json(result);
}
