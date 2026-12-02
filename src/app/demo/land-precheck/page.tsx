// 示範頁 /demo/land-precheck：地政送件前「一疊文件 → 讀出欄位 → 跨文件核對 → 紅黃綠燈」的結果畫面。
// 全部虛構資料、靜態、不接模型；不放導覽、不進 sitemap、noindex。

import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/site/site-chrome";
import { DEMO_DOCS, DEMO_SEALS, demoResults, docName, type Light } from "@/content/demo-land-precheck";

export const metadata: Metadata = {
  title: "送件前文件核對示範｜詔雲科技 aixmoment",
  description: "用虛構資料示範：讀出每份文件的欄位，跨文件核對，標出要人工確認的地方。",
  robots: { index: false, follow: false },
};

const CTA = "/?utm_campaign=land-online#contact";

const LIGHT: Record<Light, { label: string; dot: string; chip: string }> = {
  green: { label: "一致", dot: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  yellow: { label: "請確認", dot: "bg-amber-400", chip: "bg-amber-50 text-amber-900 ring-amber-200" },
  red: { label: "不一致", dot: "bg-red-500", chip: "bg-red-50 text-red-800 ring-red-200" },
};

function Badge({ light }: { light: Light }) {
  const l = LIGHT[light];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${l.chip}`}>
      <span className={`h-2 w-2 rounded-full ${l.dot}`} aria-hidden="true" />
      {l.label}
    </span>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-3 text-lg font-semibold text-ink-900">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-sm text-white">{n}</span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function LandPrecheckDemo() {
  const rows = demoResults();
  const seals = DEMO_SEALS;
  const all = [...rows.map((r) => r.light), ...seals.map((s) => s.light)];
  const count = (l: Light) => all.filter((x) => x === l).length;
  const totalPages = DEMO_DOCS.reduce((s, d) => s + d.pages, 0);
  // 依嚴重程度排：紅、黃、綠，讓人先看要處理的。
  const order: Record<Light, number> = { red: 0, yellow: 1, green: 2 };
  const sorted = [...rows].sort((a, b) => order[a.light] - order[b.light]);

  return (
    <div className="min-h-screen bg-white text-ink-900">
      <SiteHeader ctaHref={CTA} />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
          示範畫面：以下人名、地號、日期全部是虛構的，畫面是靜態的，沒有連到任何系統。
        </p>
        <h1 className="mt-6 text-balance text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
          送件前的文件核對，結果長這樣
        </h1>
        <p className="mt-3 leading-relaxed text-ink-700">
          一件虛構的買賣移轉案。工具先讀出每份文件的欄位，跨文件比對，再把要人看的地方標出來；最後判斷仍由事務所的人來做。
        </p>

        <Step n={1} title={`放進一疊文件（${DEMO_DOCS.length} 份、${totalPages} 頁）`}>
          <ul className="grid gap-2 sm:grid-cols-3">
            {DEMO_DOCS.map((d) => (
              <li key={d.id} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                <span className="font-medium">{d.name}</span>
                <span className="ml-1 text-ink-500">· {d.pages} 頁</span>
              </li>
            ))}
          </ul>
        </Step>

        <Step n={2} title="讀出每份文件的欄位">
          <div className="grid gap-3 sm:grid-cols-2">
            {rows.map((r) => (
              <div key={r.key} className="rounded-lg border border-slate-200">
                <p className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium">{r.label}</p>
                <dl className="divide-y divide-slate-100 text-sm">
                  {Object.entries(r.values).map(([doc, v]) => (
                    <div key={doc} className="flex justify-between gap-3 px-3 py-2">
                      <dt className="text-ink-500">{docName(doc)}</dt>
                      <dd className="text-right">{v ?? <span className="text-amber-700">（沒有讀到）</span>}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </Step>

        <Step n={3} title="跨文件核對">
          <ul className="space-y-3">
            {sorted.map((r) => (
              <li key={r.key} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-4">
                <div>
                  <p className="font-medium">{r.label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-700">{r.note}</p>
                </div>
                <Badge light={r.light} />
              </li>
            ))}
          </ul>
          <h3 className="mt-6 font-medium">印章和印鑑證明比對</h3>
          <ul className="mt-3 space-y-3">
            {seals.map((s) => (
              <li key={s.where} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-4">
                <div>
                  <p className="font-medium">{s.where}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-700">{s.note}</p>
                </div>
                <Badge light={s.light} />
              </li>
            ))}
          </ul>
        </Step>

        <Step n={4} title="結果摘要">
          <div className="grid grid-cols-3 gap-3 text-center">
            {(["red", "yellow", "green"] as Light[]).map((l) => (
              <div key={l} className={`rounded-lg p-4 ring-1 ${LIGHT[l].chip}`}>
                <p className="text-2xl font-bold">{count(l)}</p>
                <p className="mt-1 text-sm">{LIGHT[l].label}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink-700">
            主辦的人只要看紅燈和黃燈的幾項。文件在事務所自己的電腦上處理，不必上傳到外部。
          </p>
        </Step>

        <section className="mt-12 rounded-xl bg-brand-50 p-6 ring-1 ring-brand-100">
          <h2 className="font-semibold text-ink-900">想用你們的案件類型試試看？</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            留下常送的案件類型和最常卡關的地方，Adam 會回信約 30 分鐘視訊。
          </p>
          <a
            href={CTA}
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
