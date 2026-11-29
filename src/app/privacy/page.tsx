// 個資告知與查詢／刪除管道 — spec CONFLICT-002（透明告知、提供查詢與刪除）

import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/site/site-chrome";
import { COMPANY } from "@/content/site";

export const metadata: Metadata = {
  title: "隱私權與個資查詢｜詔雲科技 aixmoment",
  description: "我們蒐集哪些資料、怎麼使用，以及如何查詢或刪除您的資料。",
};

const mail = (subject: string) =>
  `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}`;

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-ink-900">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">隱私權與個資查詢</h1>
        <div className="mt-8 space-y-8 leading-relaxed text-ink-700">
          <section>
            <h2 className="text-lg font-semibold text-ink-900">我們蒐集什麼</h2>
            <p className="mt-2">
              {COMPANY.name}（統一編號 {COMPANY.taxId}）會從經濟部商工登記公示資料等公開來源，蒐集企業名稱、登記地址、資本額與設立日期，用來了解哪些企業可能需要系統升級服務。我們不會從公開資料中保存負責人姓名。若您主動與我們聯絡，我們也會保存您提供的聯絡方式和往來紀錄。
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink-900">怎麼使用、保存多久</h2>
            <p className="mt-2">
              資料只用於業務聯繫與服務提供，不會出售或提供給第三方。聯絡資訊會加密保存；超過 12 個月沒有往來的資料會定期清除。
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink-900">網站流量分析</h2>
            <p className="mt-2">
              本網站使用 Google Analytics 與 Microsoft Clarity 統計瀏覽情形（例如造訪頁面、停留時間、點擊位置），用來改善網站內容。這些工具使用 Cookie，不會用來識別您的個人身分；您可以在瀏覽器設定中封鎖 Cookie。
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink-900">您的權利</h2>
            <p className="mt-2">您可以隨時要求查詢、更正、停止聯繫或刪除您的資料。我們會先以 email 確認您的身分，並在 15 天內回覆。</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a className="rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-900" href={mail("個資查詢申請")}>
                申請查詢我的資料
              </a>
              <a className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:border-brand-500" href={mail("個資刪除／停止聯繫申請")}>
                申請刪除或停止聯繫
              </a>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
