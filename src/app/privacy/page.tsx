// 個資告知與查詢／刪除管道 — spec CONFLICT-002（透明告知、提供查詢與刪除）

import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/site/site-chrome";
import { COMPANY } from "@/content/site";
import { LEAD_RETENTION_YEARS } from "@/lib/lead-rules";
import { PAGE_VIEW_RETENTION_MONTHS } from "@/lib/traffic-retention";
import { ANALYTICS_TOOLS } from "@/components/site/analytics";

export const metadata: Metadata = {
  title: "隱私權與個資查詢｜詔雲科技 aixmoment",
  description: "我們蒐集哪些資料、怎麼使用，以及如何查詢或刪除您的資料。",
};

const mail = (subject: string) =>
  `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}`;

export default function PrivacyPage() {
  // 和 <Analytics /> 用同一個判斷：有設定 ID 的工具才會載入，也才寫進這一頁。
  const analyticsTools = ANALYTICS_TOOLS;
  return (
    <div className="min-h-screen bg-white text-ink-900">
      <SiteHeader ctaHref="/#contact" />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">隱私權與個資查詢</h1>
        <div className="mt-8 space-y-8 leading-relaxed text-ink-700">
          <section>
            <h2 className="text-lg font-semibold text-ink-900">我們蒐集什麼、從哪裡來</h2>
            <p className="mt-2">
              {COMPANY.name}（統一編號 {COMPANY.taxId}）從下列政府公開資料蒐集企業與事務所的基本資料，用來了解哪些企業可能需要系統升級服務：
            </p>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                經濟部商工登記公示資料：公司名稱、登記地址、資本額、設立日期。我們不保存負責人姓名。
              </li>
              <li>
                內政部地政司「地政士開業資料」（政府資料開放平臺資料集 25111，依政府資料開放授權條款第 1 版利用）：事務所名稱、事務所地址、傳真、所屬公會。事務所名稱含有地政士姓名時，也包含該姓名；我們不保存執照字號、身分證字號或住家地址。
              </li>
            </ul>
            <p className="mt-2">若您主動與我們聯絡，我們也會保存您提供的聯絡方式和往來紀錄。</p>
          </section>
          <section id="inquiry" className="scroll-mt-20">
            <h2 className="text-lg font-semibold text-ink-900">網站詢問</h2>
            <p className="mt-2">
              透過網站詢問表單，我們會收到您填寫的稱呼、email 或電話、行業、想解決的事（從公司其他網站送來的詢問，也可能包含您選填的公司名稱）。為了防止大量灌入的垃圾訊息，我們也會保存一個由來源 IP 換算出的代碼（無法還原成 IP），只用來限制同一來源每小時的送出次數。
            </p>
            <p className="mt-2">
              這些資料只用來回覆您的詢問、約定討論時間和後續聯絡，會加密存進我們的客戶名單。回覆信由 AI 協助撰寫，並在信末註明；涉及報價或簽約的內容由 Adam 本人確認。保存期限和下方相同：最後一次往來滿 {LEAD_RETENTION_YEARS} 年刪除，您也可以隨時申請提前刪除。
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink-900">怎麼使用、保存多久</h2>
            <p className="mt-2">
              資料只用於業務聯繫與服務提供，由{COMPANY.name}與銷售合作夥伴在臺灣境內使用，不會出售或提供給其他第三方。聯絡資訊會加密保存。
            </p>
            <p className="mt-2">
              最後一次往來（沒有往來過的，從取得日起算）滿 {LEAD_RETENTION_YEARS} 年，資料會在每日清除時刪除；您提出刪除申請後，也會在下一次每日清除時刪除。已成為客戶的資料依合約另行保存。
            </p>
          </section>
          <section id="login" className="scroll-mt-24">
            <h2 className="text-lg font-semibold text-ink-900">管理後台登入（Google／LINE）</h2>
            <p className="mt-2">
              本網站的管理後台只開放{COMPANY.name}授權的人員登入，可以用 Google 或 LINE 帳號登入。登入時我們向 Google 或 LINE 取得您的 email、名稱和帳號識別碼。email 僅用於確認登入者的身分，比對是否為授權人員；不會用於行銷、不會寄送廣告，也不會提供給第三方。未授權的 email 會被拒絕登入，我們不保存它。
            </p>
          </section>
          <section id="traffic" className="scroll-mt-20">
            <h2 className="text-lg font-semibold text-ink-900">網站流量統計</h2>
            <p className="mt-2">
              為了知道哪些文章有人看、讀者從哪裡來，本網站用自己的伺服器記錄一筆很簡單的瀏覽紀錄：看了哪一頁、從哪個網站連過來（只記網域，例如 facebook.com）、連結上的 utm_source／utm_campaign 參數、日期，以及裝置大類（手機、平板或電腦）。管理後台和登入頁不記錄。
            </p>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>這項統計不使用 Cookie，也不載入第三方的追蹤程式。</li>
              <li>
                不保存 IP。為了計算「當天有幾位不同的訪客」，我們把 IP 和瀏覽器資訊加上一組每天更換的隨機值，換算成無法還原的代碼；隨機值隔天就刪除，所以無法跨日辨認同一個人，也無法用來識別您的身分。
              </li>
              <li>這些瀏覽紀錄保存 {PAGE_VIEW_RETENTION_MONTHS} 個月，到期後在每日清除時刪除。同一來源短時間內送出過多紀錄時，超過的部分不記錄。</li>
              <li>明顯的搜尋引擎爬蟲與自動程式不列入統計。瀏覽器開啟「不要追蹤」（Do Not Track 或 Global Privacy Control）時，我們不送出這筆紀錄。</li>
              <li>
                瀏覽期間，網頁會在您的瀏覽器分頁暫存（sessionStorage，關閉分頁就消失）這次進站的頁面、來源網域、utm 參數和最後讀過的文章。只有當您送出詢問表單時，這幾項才會和詢問一起送出，讓我們知道哪篇文章帶來詢問。
              </li>
              <li>
                {COMPANY.name}的其他網站（aixmoment.com 及其子網域）也用同一套方式把瀏覽紀錄和詢問送到本網站的伺服器集中保存，記錄內容、保存期限和上面相同，另外會記下是從哪個網站送來的。
              </li>
            </ul>
            {analyticsTools.length > 0 && (
              <p className="mt-2">
                另外，本網站也使用 {analyticsTools.join(" 與 ")} 統計瀏覽情形（例如造訪頁面、停留時間、點擊位置），用來改善網站內容。這些工具使用 Cookie，不會用來識別您的個人身分；您可以在瀏覽器設定中封鎖 Cookie。
              </p>
            )}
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
