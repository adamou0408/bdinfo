// GET：本週與上週的流量數字（台北時間，週一到週日）。
// AI 用 Authorization: Bearer <INTAKE_API_TOKEN>；後台用登入的 session。說明見 docs/handoff/owned-traffic.md

import { NextRequest, NextResponse } from "next/server";
import { isIntakeAuthorized } from "@/lib/intake-auth";
import { requireAuth } from "@/lib/auth-guard";
import { weeklyReport } from "@/services/traffic";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (authorization) {
    if (!isIntakeAuthorized(authorization)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  } else {
    const { error } = await requireAuth(["admin", "market_developer"]);
    if (error) return error;
  }
  try {
    return NextResponse.json(await weeklyReport(), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("GET /api/traffic/weekly error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
