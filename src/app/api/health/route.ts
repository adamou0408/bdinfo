// Health check for the host (Render healthCheckPath): 200 only when the database answers.
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, version: process.env.RENDER_GIT_COMMIT?.slice(0, 7) ?? "dev" });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
