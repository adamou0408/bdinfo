// 名單列表的篩選選項：直接從資料庫實際寫入的值產生，選項和資料永遠一致。

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export interface FacetOption {
  value: string;
  count: number;
}

export async function GET() {
  const { error } = await requireAuth(["admin", "market_developer"]);
  if (error) return error;

  const [industries, cities] = await Promise.all([
    prisma.lead.groupBy({
      by: ["industry"],
      where: { industry: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    }),
    prisma.$queryRaw<{ city: string; count: bigint }[]>`
      SELECT substr(t, 6) AS city, count(*) AS count
      FROM leads, unnest(tags) AS t
      WHERE t LIKE 'city:%'
      GROUP BY t
      ORDER BY count(*) DESC`,
  ]);

  return NextResponse.json({
    industries: industries.map((g) => ({ value: g.industry as string, count: g._count.id })),
    cities: cities.map((c) => ({ value: c.city, count: Number(c.count) })),
  });
}
