// Public-site copy. Rules (see CLAUDE.md): facts only, no invented clients or metrics,
// nothing confidential (no client/agency names, patents, internal projects).

import { STARTING_PRICE } from "@/lib/pricing";

export const COMPANY = {
  name: "詔雲科技",
  brand: "aixmoment",
  taxId: "60637873",
  person: "Adam",
  email: "adam@aixmoment.com",
  site: "https://aixmoment.com",
};

/** Public origin of this site (canonical URLs, sitemap). */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://biz.aixmoment.com";

/** Main call-to-action: the inquiry form (CtaBand, id="contact") on the same page. */
export const CTA_ANCHOR = "#contact";

/** Fallback under the form: booking link once B5 in OWNER-TODO is done, otherwise mailto. */
export const CTA_URL =
  process.env.NEXT_PUBLIC_BOOKING_URL ||
  `mailto:${COMPANY.email}?subject=${encodeURIComponent("預約 30 分鐘流程盤點")}`;

export const CTA_FALLBACK_LABEL = process.env.NEXT_PUBLIC_BOOKING_URL ? "直接選時間" : `直接寄信到 ${COMPANY.email}`;

export const PAINS = [
  {
    title: "訂單、出貨、對帳在 Excel 和 LINE 之間來回",
    body: "同一筆訂單抄三次，月底對帳靠人工比對。人一請假，進度就斷掉。",
  },
  {
    title: "關鍵判斷全靠老師傅的眼睛",
    body: "文件審查、印鑑核對、品質判讀都靠經驗，新人學得慢，出錯時也很難追。",
  },
  {
    title: "資料不能上雲，現成軟體又套不進來",
    body: "客戶資料、送件文件必須留在公司內部，買來的套裝系統又和實際流程不合。",
  },
];

export const SERVICES = [
  {
    title: "流程系統化",
    body: "把報價、訂單、出貨、採購、案件進度收進同一套系統，老闆用手機就能簽核和看報表。",
    tags: ["ERP／CRM", "案件管理", "團購通路", "手機簽核"],
  },
  {
    title: "AI 文件與影像辨識",
    body: "掃描文件自動分類、抽欄位，再用規則交叉檢查，可以部署在公司內部，資料不出門。",
    tags: ["地端部署", "文件辨識", "跨文件勾稽"],
  },
  {
    title: "資料整合與儀表板",
    body: "串起 ERP、資料庫和政府開放資料，把散落各處的數字整理成每天都會打開來看的儀表板。",
    tags: ["資料串接", "儀表板", "開放資料"],
  },
];

/** 現況只用三種說法，對應 docs/portfolio-overview.md 的成熟度。 */
export type WorkStatus = "已上線" | "可示範" | "原型";

export interface Work {
  title: string;
  /** 一句話：這個作品做什麼。 */
  what: string;
  status: WorkStatus;
  /** 現況補充，只寫事實；沒有就不寫。 */
  note?: string;
  link?: { href: string; label: string };
  tech?: string[];
}

export interface ProductLine {
  id: string;
  title: string;
  /** 這條線服務誰。 */
  audience: string;
  works: Work[];
}

// 順序即呈現順序：地政／代書線有實際收入，排第一（Adam 2026-11-29 決定）。
// 只放 docs/portfolio-overview.md 總覽表裡的作品；自用投資研究、股票訊號、
// 內部簽核平台、text2data 與正職相關專案不放。
export const PRODUCT_LINES: ProductLine[] = [
  {
    id: "land",
    title: "地政／代書",
    audience: "地政士事務所、地政相關機關",
    works: [
      {
        title: "印鑑比對系統",
        what: "PDF 每一頁的印章自動和印鑑圖比對，標出位置並產出差異熱圖，支援多印鑑。",
        status: "已上線",
        note: "已銷售導入政府機關，在內網離線運作，以年度離線授權交付。核心比對方法專利申請中。",
        tech: ["影像處理", "離線授權", "Docker"],
      },
      {
        title: "代書事務所案件管理",
        what: "以案件為中心管理買賣過戶進度、履保與代償金流、內部交辦；客戶可以唯讀查詢進度。",
        status: "可示範",
        note: "核心模組已在測試區和正式區驗證，支援 Docker 部署。",
        tech: ["NestJS", "PostgreSQL", "Next.js"],
      },
      {
        title: "登記文件 AI 辨識與勾稽",
        what: "掃描文件自動分類、抽欄位，再用規則做跨文件一致性與稅額算術檢查。",
        status: "可示範",
        note: "全程可在內網離線執行，附驗證樣本集，可以重複測試。",
        tech: ["地端 VLM", "規則引擎"],
      },
      {
        title: "繼承系統表",
        what: "輸入親屬關係，自動算出繼承順位和應繼分。",
        status: "原型",
      },
    ],
  },
  {
    id: "web-data",
    title: "傳產網站與數據",
    audience: "需要官網、招商頁或數據儀表板的傳統產業",
    works: [
      {
        title: "停車場招商網站",
        what: "傳統產業官網範本，示範一個傳產品牌對外該有的門面。",
        status: "已上線",
        note: "示範站使用虛構品牌。",
        link: { href: "https://parking.aixmoment.com", label: "開啟示範站" },
      },
      {
        title: "開放資料房市觀測站",
        what: "整理實價登錄等政府開放資料，算出各鄉鎮市區的房市指標，自動標出市場訊號。",
        status: "已上線",
        link: { href: "https://estate.aixmoment.com", label: "開啟儀表板" },
        tech: ["Astro", "開放資料", "Cloudflare"],
      },
    ],
  },
  {
    id: "smb",
    title: "中小企業產品",
    audience: "貿易、批發、食品、製造等中小企業",
    works: [
      {
        title: "團購通路平台",
        what: "團主開團推薦、廠商自己收款出貨開發票，消費者用 LINE 下單，系統計算分潤和對帳。",
        status: "可示範",
        note: "示範站資料皆為虛構。",
        link: { href: "https://tuan.aixmoment.com", label: "開啟示範站" },
        tech: ["Next.js", "LINE 登入", "綠界金流"],
      },
      {
        title: "中小企業營運系統",
        what: "ERP、CRM 與手機簽核放在同一套系統，內建負責人、業務、倉管、會計四種角色。",
        status: "可示範",
        note: "示範站資料皆為虛構。",
        link: { href: "https://tuan.aixmoment.com/erp", label: "開啟示範站" },
        tech: ["Next.js", "PostgreSQL", "LINE 整合"],
      },
    ],
  },
  {
    id: "ai",
    title: "AI 應用",
    audience: "想先試小規模 AI 應用的團隊",
    works: [
      {
        title: "心靈健身房",
        what: "跟 AI 先練一次難開口的職場對話，再去和真人談。",
        status: "已上線",
        note: "試點中，採邀請制。",
        link: { href: "https://emo.aixmoment.com", label: "開啟網站" },
      },
      {
        title: "收納 App",
        what: "拍照建立物品清單，AI 依物品給收納建議。",
        status: "原型",
      },
    ],
  },
];

export const ALL_WORKS: Work[] = PRODUCT_LINES.flatMap((l) => l.works);

export const PROCESS = [
  { step: "01", title: "30 分鐘流程盤點", body: "視訊聊聊現在怎麼做、卡在哪裡。不適合做系統的，我們會直接說。" },
  { step: "02", title: "需求書與固定範圍報價", body: "先寫清楚做什麼、不做什麼，雙方確認後才開始。" },
  { step: "03", title: "分段交付", body: "每個階段都有能實際操作的版本，邊用邊調整，不會等到最後才看到成品。" },
  { step: "04", title: "上線與維運", body: "協助資料搬移和教育訓練，上線後可選擇月費維運。" },
];

export const FAQ = [
  {
    q: "我們公司規模不大，也適合嗎？",
    a: "適合。我們的案子大多從一個最痛的流程開始，先做小、先上線，有效再擴大。",
  },
  {
    q: "資料安全怎麼處理？",
    a: "可以完全部署在貴公司內網或指定的主機，AI 模型也可以在地端執行，資料不必送到外部服務。",
  },
  {
    q: "多久可以上線？費用怎麼算？",
    a: `${STARTING_PRICE}，實際依範圍而定。盤點後會給你書面的範圍、時程和固定報價，不會用模糊的人天計價。`,
  },
  {
    q: "現有的 ERP 或 Excel 要整個換掉嗎？",
    a: "不一定。很多時候是把既有系統串起來，補上缺的那一段，保留大家已經習慣的工具。",
  },
  {
    q: "可以申請政府補助嗎？",
    a: "可以一起評估當年度的中小企業數位轉型補助是否適用，並協助準備申請所需的文件。",
  },
];
