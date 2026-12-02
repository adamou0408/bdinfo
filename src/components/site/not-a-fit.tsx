// 每篇 /notes 文章結尾的共用區塊：先誠實說哪些情況不適合找我們（雙面訊息），再給一個行動呼籲（詢問表單）。
// 依據：docs/strategy/sales-psychology.md「可信度與雙面訊息」。文章不要各自手寫這段。

import Link from "next/link";
import { SMALL_JOB_BUDGET_TWD, STARTING_PRICE_LINE } from "@/lib/pricing";


export function notAFitReasons(budget: number | null = SMALL_JOB_BUDGET_TWD): { title: string; detail: string }[] {
  return [
    {
      title: "需要 24 小時駐點維運或現場值班",
      detail: "我們做流程系統與遠端維護，不提供駐點人力；這類需求找系統整合商或委外維運會比較合適。",
    },
    {
      title: budget ? `預算在 ${budget.toLocaleString("zh-TW")} 元以下的一次性小改` : "只改一個欄位、一張報表的一次性小改",
      detail: "這類需求用現成工具或接案平台通常更快也更省，我們聊過也會這樣建議。",
    },
    {
      title: "要求我們保證營收成長",
      detail: "我們能讓流程少花時間、少出錯，營收還受市場和定價影響，我們不做這種保證。",
    },
  ];
}

export function NotAFit({ campaign }: { campaign?: string | null }) {
  const href = campaign ? `/?utm_campaign=${encodeURIComponent(campaign)}#contact` : "/#contact";
  return (
    <section className="mt-12 rounded-xl bg-brand-50 p-6 ring-1 ring-brand-100" aria-labelledby="not-a-fit">
      <h2 id="not-a-fit" className="font-semibold text-ink-900">
        哪些情況不適合找我們
      </h2>
      <ul className="mt-3 space-y-3 text-sm leading-relaxed text-ink-700">
        {notAFitReasons().map((r) => (
          <li key={r.title} className="flex gap-2">
            <span aria-hidden="true" className="mt-0.5 text-ink-500">✕</span>
            <span>
              <span className="font-medium text-ink-900">{r.title}</span>
              <br />
              {r.detail}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 border-t border-brand-100 pt-4 text-sm font-medium leading-relaxed text-ink-900">
        {STARTING_PRICE_LINE}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        不是以上情況，就用一句話告訴我們想解決的事。1 個工作天內回覆，第一次 30 分鐘線上盤點，不推銷。
      </p>
      <Link
        href={href}
        className="mt-4 inline-block rounded-md bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-900"
      >
        填詢問表單
      </Link>
    </section>
  );
}
