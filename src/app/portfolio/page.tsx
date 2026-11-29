// Spec: specs/market-development-tool/spec.md — US-PC-002 (Public Portfolio)
// Built-in works are grouped by product line (land/scrivener first); cases curated in the
// dashboard follow as client cases.

import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SiteHeader, SiteFooter, CaseCard, WorkCard, CtaBand } from "@/components/site/site-chrome";
import { PRODUCT_LINES } from "@/content/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "作品｜詔雲科技 aixmoment",
  description: "依產品線整理的實際作品：地政／代書、傳產網站與數據、中小企業產品、AI 應用。",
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
            依產品線整理。每個作品寫明做什麼和目前狀態；有公開示範站的，可以直接點進去操作。
          </p>
          <nav aria-label="產品線" className="mt-6 flex flex-wrap gap-2 text-sm">
            {PRODUCT_LINES.map((line) => (
              <a
                key={line.id}
                href={`#${line.id}`}
                className="rounded-full border border-slate-300 bg-white px-3 py-1 text-ink-700 hover:border-brand-500 hover:text-brand-700"
              >
                {line.title}
              </a>
            ))}
          </nav>
        </div>
      </section>
      <main className="mx-auto max-w-6xl space-y-14 px-4 pb-16 sm:px-6">
        {PRODUCT_LINES.map((line) => (
          <section key={line.id} id={line.id} className="scroll-mt-20">
            <h2 className="text-2xl font-bold">{line.title}</h2>
            <p className="mt-1 text-ink-500">{line.audience}</p>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {line.works.map((w) => (
                <WorkCard key={w.title} w={w} />
              ))}
            </div>
          </section>
        ))}
        {dbCases.length > 0 && (
          <section id="clients" className="scroll-mt-20">
            <h2 className="text-2xl font-bold">客戶案例</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
            </div>
          </section>
        )}
      </main>
      <CtaBand />
      <SiteFooter />
    </div>
  );
}
