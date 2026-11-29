import Link from "next/link";
import { COMPANY, CTA_ANCHOR, CTA_FALLBACK_LABEL, CTA_URL, type Work, type WorkStatus } from "@/content/site";
import { Analytics } from "./analytics";
import { PageViewBeacon } from "./page-view";
import { InquiryForm } from "./inquiry-form";

/** ctaHref: "#contact" on pages that have the form (CtaBand); "/#contact" elsewhere. */
export function SiteHeader({ ctaHref = CTA_ANCHOR }: { ctaHref?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-brand-700">{COMPANY.name}</span>
          <span className="hidden text-sm text-ink-500 sm:inline">{COMPANY.brand}</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm text-ink-700">
          <a href="/#services" className="hidden hover:text-brand-700 md:inline">服務</a>
          <a href="/portfolio" className="hidden hover:text-brand-700 md:inline">作品</a>
          <a href="/notes" className="hover:text-brand-700">文章</a>
          <a href="/#process" className="hidden hover:text-brand-700 md:inline">合作流程</a>
          <a href="/#faq" className="hidden hover:text-brand-700 md:inline">常見問題</a>
          <a
            href={ctaHref}
            className="rounded-md bg-brand-700 px-4 py-2 font-medium text-white shadow-sm transition hover:bg-brand-900"
          >
            預約盤點
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <Analytics />
      <PageViewBeacon />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-ink-500 sm:grid-cols-2 sm:px-6">
        <div>
          <p className="font-semibold text-ink-900">{COMPANY.name}（{COMPANY.brand}）</p>
          <p className="mt-1">統一編號 {COMPANY.taxId}</p>
          <p className="mt-1">
            聯絡：<a className="text-brand-700 hover:underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          </p>
        </div>
        <div className="sm:text-right">
          <p>
            <a className="hover:text-brand-700" href={COMPANY.site}>aixmoment.com</a>
            <span className="mx-2">·</span>
            <a className="hover:text-brand-700" href="/privacy">隱私權與個資查詢</a>
          </p>
          <p className="mt-1">© {new Date().getFullYear()} {COMPANY.name}</p>
        </div>
      </div>
    </footer>
  );
}

export function CaseCard({
  c,
}: {
  c: {
    title: string;
    industry: string;
    challenge: string;
    approach: string;
    outcome: string;
    link?: { href: string; label: string };
    tech?: string[];
    testimonial?: string | null;
  };
}) {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <span className="w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">{c.industry}</span>
      <h3 className="mt-3 text-lg font-semibold text-ink-900">{c.title}</h3>
      <dl className="mt-4 space-y-3 text-sm leading-relaxed">
        <div>
          <dt className="font-medium text-ink-500">挑戰</dt>
          <dd className="mt-0.5 text-ink-700">{c.challenge}</dd>
        </div>
        <div>
          <dt className="font-medium text-ink-500">做法</dt>
          <dd className="mt-0.5 text-ink-700">{c.approach}</dd>
        </div>
        <div>
          <dt className="font-medium text-ink-500">現況</dt>
          <dd className="mt-0.5 font-medium text-ink-900">{c.outcome}</dd>
        </div>
      </dl>
      {c.testimonial && (
        <blockquote className="mt-4 border-l-4 border-brand-100 pl-3 text-sm italic text-ink-700">「{c.testimonial}」</blockquote>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        {c.tech?.map((t) => (
          <span key={t} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-ink-500">{t}</span>
        ))}
        {c.link && (
          <a
            href={c.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-sm font-medium text-brand-700 hover:underline"
          >
            {c.link.label} →
          </a>
        )}
      </div>
    </article>
  );
}

const STATUS_STYLE: Record<WorkStatus, string> = {
  已上線: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  可示範: "bg-brand-50 text-brand-700 ring-brand-100",
  原型: "bg-slate-100 text-ink-500 ring-slate-200",
};

export function StatusBadge({ status }: { status: WorkStatus }) {
  return (
    <span className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${STATUS_STYLE[status]}`}>
      {status}
    </span>
  );
}

export function WorkCard({ w }: { w: Work }) {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink-900">{w.title}</h3>
        <StatusBadge status={w.status} />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-700">{w.what}</p>
      {w.note && <p className="mt-2 text-sm font-medium leading-relaxed text-ink-900">{w.note}</p>}
      {(w.tech?.length || w.link) && (
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          {w.tech?.map((t) => (
            <span key={t} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-ink-500">{t}</span>
          ))}
          {w.link && (
            <a
              href={w.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto text-sm font-medium text-brand-700 hover:underline"
            >
              {w.link.label} →
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export function CtaBand() {
  return (
    <section id="contact" className="scroll-mt-16 bg-brand-900">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">先花 30 分鐘，看看哪個流程最值得先改</h2>
          <p className="mx-auto mt-3 max-w-2xl text-brand-100">
            不推銷、不綁約。留下想解決的事，我們回信約時間；聊完就算決定不做，你也會帶走一份流程盤點重點。
          </p>
        </div>
        <div className="mt-8">
          <InquiryForm fallbackHref={CTA_URL} fallbackLabel={CTA_FALLBACK_LABEL} />
        </div>
      </div>
    </section>
  );
}
