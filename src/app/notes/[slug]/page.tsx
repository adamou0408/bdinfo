// 文章頁 /notes/[slug]：建置時從 Markdown 產生靜態頁。文末只有一個行動：到首頁詢問表單。

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site/site-chrome";
import { getAllNotes, getNote } from "@/content/notes";
import { renderMarkdown } from "@/lib/markdown";
import { COMPANY, SITE_URL } from "@/content/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllNotes().map((n) => ({ slug: n.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const n = getNote(params.slug);
  if (!n) return {};
  return {
    title: `${n.title}｜詔雲科技 aixmoment`,
    description: n.description,
    alternates: { canonical: `/notes/${n.slug}` },
    openGraph: { title: n.title, description: n.description, type: "article", locale: "zh_TW", publishedTime: n.date },
  };
}

export default function NotePage({ params }: { params: { slug: string } }) {
  const n = getNote(params.slug);
  if (!n) notFound();
  const url = `${SITE_URL}/notes/${n.slug}`;
  const org = { "@type": "Organization", name: `${COMPANY.name} ${COMPANY.brand}`, url: SITE_URL };
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: n.title,
    description: n.description,
    datePublished: n.date,
    dateModified: n.date,
    inLanguage: "zh-TW",
    keywords: n.tags.join(", "),
    mainEntityOfPage: url,
    url,
    author: org,
    publisher: org,
  };

  return (
    <div className="min-h-screen bg-white text-ink-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <SiteHeader ctaHref="/#contact" />
      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <p className="text-sm">
          <Link href="/notes" className="text-brand-700 hover:underline">← 全部文章</Link>
        </p>
        <article className="mt-6">
          <p className="text-xs font-medium text-brand-500">
            {n.lineLabel}
            <span className="mx-2 text-slate-300">·</span>
            <time dateTime={n.date} className="text-ink-500">{n.date}</time>
          </p>
          <h1 className="mt-2 text-balance text-2xl font-bold leading-snug tracking-tight sm:text-3xl">{n.title}</h1>
          <div className="note-body mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(n.body) }} />
          {n.tags.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="標籤">
              {n.tags.map((t) => (
                <li key={t} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-ink-500">{t}</li>
              ))}
            </ul>
          )}
        </article>
        <section className="mt-12 rounded-xl bg-brand-50 p-6 ring-1 ring-brand-100">
          <h2 className="font-semibold text-ink-900">想看看你們的流程哪裡最值得先改？</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            留下想解決的事，我們回信約 30 分鐘視訊。不適合做系統的，會直接說。
          </p>
          <a
            href={n.campaign ? `/?utm_campaign=${n.campaign}#contact` : "/#contact"}
            className="mt-4 inline-block rounded-md bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-900"
          >
            預約 30 分鐘流程盤點
          </a>
        </section>
        <p className="mt-6 text-xs text-ink-500">（AI 協助撰寫）</p>
      </main>
      <SiteFooter />
    </div>
  );
}
