"use client";

// 網站詢問表單：送到 POST /api/inquiries，寫進 CRM；AI 先回覆、約時間。
// 送不出去時仍有 mailto 備用（fallbackHref）。

import { useState } from "react";
import { readAttribution } from "./page-view";

type FieldErrors = Partial<Record<"name" | "contact" | "email" | "phone" | "industry" | "message" | "form", string>>;

/** 行業選項：只用來分類詢問，選「其他」也可以送。 */
export const INDUSTRIES = [
  "餐飲",
  "零售／電商",
  "製造",
  "營建／不動產",
  "地政／代書",
  "專業服務（會計、法律、顧問）",
  "教育／補習",
  "醫療／照護",
  "公部門／學校",
  "其他",
] as const;

const input =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-ink-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

export function InquiryForm({ fallbackHref, fallbackLabel }: { fallbackHref: string; fallbackLabel: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    // 先在畫面上擋空白欄位。行業在 API 是選填（舊網站送來不會有），biz 表單在這裡要求選。
    const blank = (k: string) => !String(data[k] ?? "").trim();
    const missing: FieldErrors = {};
    if (blank("name")) missing.name = "請填寫稱呼";
    if (blank("contact")) missing.contact = "請留 email 或電話其中一個";
    if (blank("industry")) missing.industry = "請選一個最接近的行業";
    if (blank("message")) missing.message = "請用一句話寫想解決的事";
    if (Object.keys(missing).length > 0) {
      setErrors(missing);
      return;
    }
    setState("sending");
    setErrors({});
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // 來源歸因：這次瀏覽的進站頁、來源網域、utm、最後讀過的文章（沒有個資）。
        body: JSON.stringify({ ...data, attribution: readAttribution() }),
      });
      if (res.ok) {
        setState("done");
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (res.status === 400 && body.errors) {
        // 沒填聯絡方式時 API 回在 email 上，畫面上只有一個聯絡欄位。
        const errs: FieldErrors = { ...body.errors };
        errs.contact ??= errs.email ?? errs.phone;
        setErrors(errs);
      } else setErrors({ form: body.error ?? "送出失敗，請稍後再試，或直接寄信給我們。" });
    } catch {
      setErrors({ form: "網路連線失敗，請稍後再試，或直接寄信給我們。" });
    }
    setState("idle");
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-xl bg-white p-8 text-center shadow ring-1 ring-slate-200">
        <p className="text-lg font-semibold text-ink-900">已收到，會在 1 個工作天內回覆</p>
        <p className="mt-2 text-sm text-ink-500">我們會用你留下的 email 或電話聯絡你，約第一次 30 分鐘線上盤點。</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-xl bg-white p-6 text-left shadow ring-1 ring-slate-200 sm:p-8">
      <ul className="mb-6 grid gap-2 rounded-lg bg-brand-50 px-4 py-3 text-sm text-ink-700 sm:grid-cols-2" aria-label="送出後會怎樣">
        <li>
          <span className="font-semibold text-ink-900">1 個工作天內回覆</span>
        </li>
        <li>
          <span className="font-semibold text-ink-900">第一次 30 分鐘線上盤點，不推銷</span>
        </li>
      </ul>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink-700">
          稱呼 <span className="text-red-600">*</span>
          <input name="name" required maxLength={50} autoComplete="name" placeholder="例如：王小姐" className={input} aria-invalid={!!errors.name} />
          {errors.name && <span className="mt-1 block text-xs text-red-600">{errors.name}</span>}
        </label>
        <label className="block text-sm font-medium text-ink-700">
          Email 或電話 <span className="text-red-600">*</span>
          <input
            name="contact"
            required
            maxLength={200}
            autoComplete="email"
            placeholder="擇一即可"
            className={input}
            aria-invalid={!!errors.contact}
          />
          {errors.contact && <span className="mt-1 block text-xs text-red-600">{errors.contact}</span>}
        </label>
        <label className="block text-sm font-medium text-ink-700 sm:col-span-2">
          行業 <span className="text-red-600">*</span>
          <select name="industry" required defaultValue="" className={input} aria-invalid={!!errors.industry}>
            <option value="" disabled>
              請選擇
            </option>
            {INDUSTRIES.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
          {errors.industry && <span className="mt-1 block text-xs text-red-600">{errors.industry}</span>}
        </label>
        <label className="block text-sm font-medium text-ink-700 sm:col-span-2">
          一句話說想解決的事 <span className="text-red-600">*</span>
          <input
            name="message"
            required
            maxLength={300}
            placeholder="例如：訂單在 Excel 和 LINE 之間來回，月底對帳要三天"
            className={input}
            aria-invalid={!!errors.message}
          />
          {errors.message && <span className="mt-1 block text-xs text-red-600">{errors.message}</span>}
        </label>
        {/* 陷阱欄位：真人看不到，機器人會填 */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            網站
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </div>
      {errors.form && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {errors.form}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "sending"}
        className="mt-6 w-full rounded-md bg-brand-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-900 disabled:opacity-60 sm:w-auto"
      >
        {state === "sending" ? "送出中…" : "送出，預約 30 分鐘流程盤點"}
      </button>
      <p className="mt-4 text-xs leading-relaxed text-ink-500">
        你留下的資料只用來回覆這次詢問和後續聯絡，回覆由 AI 協助撰寫，詳見
        <a href="/privacy#inquiry" className="text-brand-700 underline">隱私權說明</a>。
        不方便用表單？<a href={fallbackHref} className="text-brand-700 underline">{fallbackLabel}</a>
      </p>
    </form>
  );
}
