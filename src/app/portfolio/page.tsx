// Spec: specs/market-development-tool/spec.md — US-PC-002 (Public Portfolio)
// Cases curated in the dashboard come first; built-in featured cases fill the page.

import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SiteHeader, SiteFooter, CaseCard, CtaBand } from "@/components/site/site-chrome";
import { FEATURED_CASES } from "@/content/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "作品｜詔雲科技 aixmoment",
  description: "代書案件管理、AI 文件辨識、印鑑比對、中小企業營運系統、開放資料儀表板等實際作品。",
};

async function getDbCases() {
  try {
    return await prisma.portfolioCase.findMany({
      where: { isPublic: true },
      orderBy: { displayOrder: "asc" },
    });
  } catch (err) {
    console.error("[portfolio] DB unavailable, showing built-in cases only:", err);
    return [];
  }
}

export default async function PublicPortfolioPage() {
  const dbCases = await getDbCases();

  return (
    <div className="min-h-screen bg-white text-ink-900">
      <SiteHeader />
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">作品</h1>
          <p className="mt-3 max-w-2xl text-ink-700">
            每個案例都寫明挑戰、做法和目前狀態。有公開示範站的，可以直接點進去操作。
          </p>
        </div>
      </section>
      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {dbCases.map((c) => (
            <CaseCard
              key={c.id}
              c={{
                title: c.title,
                industry: c.clientIndustry ?? "客戶案例",
                challenge: c.problemDescription ?? "",
                approach: c.solutionDescription ?? "",
                outcome: c.results ?? "",
                testimonial: c.testimonial,
              }}
            />
          ))}
          {FEATURED_CASES.map((c) => (
            <CaseCard key={c.title} c={c} />
          ))}
        </div>
      </main>
      <CtaBand />
      <SiteFooter />
    </div>
  );
}
