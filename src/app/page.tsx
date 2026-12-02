// Public landing page for prospective clients (US-PC-001 / US-PC-002).
// The internal tool lives under /dashboard.

import type { Metadata } from "next";
import { SiteHeader, SiteFooter, StatusBadge, CtaBand } from "@/components/site/site-chrome";
import { getAllNotes } from "@/content/notes";
import { STARTING_PRICE_LINE } from "@/lib/pricing";
import { COMPANY, CTA_ANCHOR, PAINS, SERVICES, PRODUCT_LINES, PROCESS, FAQ, SITE_URL } from "@/content/site";

export const metadata: Metadata = {
  title: "傳統產業系統升級與 AI 導入｜詔雲科技 aixmoment",
  description:
    "替製造、食品、物流、營建與代書事務所做流程系統化、AI 文件辨識與資料整合。可地端部署，先盤點再報價。",
  alternates: { canonical: "/" },
  openGraph: {
    title: "傳統產業系統升級與 AI 導入｜詔雲科技",
    description: "把 Excel、紙本、LINE 群組撐不下去的流程，變成一套好用的系統。",
    type: "website",
    locale: "zh_TW",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: `${COMPANY.name} ${COMPANY.brand}`,
  url: SITE_URL,
  email: COMPANY.email,
  taxID: COMPANY.taxId,
  areaServed: "TW",
  serviceType: ["系統開發", "AI 導入", "資料整合"],
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function Home() {
  const latestNotes = getAllNotes().slice(0, 3);
  return (
    <div className="min-h-screen bg-white text-ink-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <p className="text-sm font-semibold tracking-wide text-brand-500">製造｜食品｜物流｜營建｜代書事務所</p>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Excel、紙本、LINE 群組撐不下去的流程，
            <span className="text-brand-700">交給一套好用的系統</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-700">
            替傳統產業做流程系統化、AI 文件辨識與資料整合。可以部署在公司內部，先盤點再報價，不需要的不做。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={CTA_ANCHOR}
              className="rounded-md bg-brand-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-900"
            >
              預約 30 分鐘流程盤點
            </a>
            <a
              href="#cases"
              className="rounded-md border border-slate-300 bg-white px-6 py-3 font-semibold text-ink-900 transition hover:border-brand-500 hover:text-brand-700"
            >
              看實際作品
            </a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-sm text-ink-500">
            <li>✓ 系統已導入政府機關使用</li>
            <li>✓ 公司登記統編 {COMPANY.taxId}</li>
            <li>✓ 資料可完全留在公司內網</li>
            <li>✓ 固定範圍報價，分段交付</li>
          </ul>
        </div>
      </section>

      {/* Pains */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">這些情況，你是不是也很熟悉？</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {PAINS.map((p) => (
            <div key={p.title} className="rounded-xl border border-slate-200 p-6">
              <h3 className="font-semibold text-ink-900">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section id="services" className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">我們做三件事</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SERVICES.map((s) => (
              <div key={s.title} className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h3 className="text-lg font-semibold text-brand-700">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{s.body}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <span key={t} className="rounded bg-brand-50 px-2 py-0.5 text-xs text-brand-700">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Works, grouped by product line */}
      <section id="cases" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">實際作品</h2>
            <p className="mt-2 text-ink-500">依產品線整理，只寫做過的事和目前的狀態。</p>
          </div>
          <a href="/portfolio" className="text-sm font-medium text-brand-700 hover:underline">看全部作品 →</a>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {PRODUCT_LINES.map((line) => (
            <div key={line.id} className="rounded-xl border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-brand-700">{line.title}</h3>
              <p className="mt-1 text-sm text-ink-500">{line.audience}</p>
              <ul className="mt-4 divide-y divide-slate-100">
                {line.works.map((w) => (
                  <li key={w.title} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="font-medium text-ink-900">{w.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-ink-700">{w.what}</p>
                    </div>
                    <StatusBadge status={w.status} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Process */}
      <section id="process" className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">合作流程</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {PROCESS.map((p) => (
              <li key={p.step} className="rounded-xl bg-white p-6 ring-1 ring-slate-200">
                <span className="text-sm font-bold text-brand-500">{p.step}</span>
                <h3 className="mt-2 font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{p.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm font-medium text-ink-900">{STARTING_PRICE_LINE}</p>
        </div>
      </section>

      {/* Notes: 標題只是導覽，這一段唯一的行動是「看全部文章」 */}
      <section id="notes" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">實務筆記</h2>
            <p className="mt-2 text-ink-500">不用先買軟體就能做的小規則，和我們做系統時整理的檢查方法。</p>
          </div>
          <a href="/notes" className="text-sm font-medium text-brand-700 hover:underline">看全部文章 →</a>
        </div>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {latestNotes.map((n) => (
            <li key={n.slug} className="rounded-xl border border-slate-200 p-6">
              <p className="text-xs font-medium text-brand-500">{n.lineLabel}</p>
              <h3 className="mt-2 font-semibold leading-snug text-ink-900">
                <a href={`/notes/${n.slug}`} className="hover:text-brand-700">{n.title}</a>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{n.description}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">常見問題</h2>
        <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                {f.q}
                <span className="ml-4 text-brand-500 transition group-open:rotate-45">＋</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand />
      <SiteFooter />
    </div>
  );
}
