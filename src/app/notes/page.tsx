// 文章列表 /notes：src/content/notes/*.md，建置時產生。

import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/site-chrome";
import { getAllNotes } from "@/content/notes";

export const metadata: Metadata = {
  title: "文章｜詔雲科技 aixmoment",
  description: "傳產實務、作品做法、地政文件檢查與主管對話的實務筆記。每篇都可以直接拿去用。",
  alternates: { canonical: "/notes" },
};

export default function NotesIndex() {
  const notes = getAllNotes();
  return (
    <div className="min-h-screen bg-white text-ink-900">
      <SiteHeader ctaHref="/#contact" />
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">文章</h1>
          <p className="mt-3 text-ink-700">
            寫給傳產老闆、事務所與主管的實務筆記：不用先買軟體就能做的小規則，以及我們做系統時整理出來的檢查方法。
          </p>
        </div>
      </section>
      <main className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {notes.map((n) => (
            <li key={n.slug} className="py-6">
              <p className="text-xs font-medium text-brand-500">
                {n.lineLabel}
                <span className="mx-2 text-slate-300">·</span>
                <time dateTime={n.date} className="text-ink-500">{n.date}</time>
              </p>
              <h2 className="mt-2 text-lg font-semibold leading-snug">
                <Link href={`/notes/${n.slug}`} className="hover:text-brand-700">{n.title}</Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{n.description}</p>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
