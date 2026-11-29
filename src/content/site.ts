// Public-site copy. Rules (see CLAUDE.md): facts only, no invented clients or metrics,
// nothing confidential (no client/agency names, patents, internal projects).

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

/** Single call-to-action target. Swap for a Cal.com link once B7 in OWNER-TODO is done. */
export const CTA_URL =
  process.env.NEXT_PUBLIC_BOOKING_URL ||
  `mailto:${COMPANY.email}?subject=${encodeURIComponent("預約 30 分鐘流程盤點")}`;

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

export interface FeaturedCase {
  title: string;
  industry: string;
  challenge: string;
  approach: string;
  outcome: string;
  link?: { href: string; label: string };
  tech: string[];
}

export const FEATURED_CASES: FeaturedCase[] = [
  {
    title: "印鑑比對系統",
    industry: "政府機關／用印核對",
    challenge: "人工核對印鑑耗時又容易看走眼，客戶要求系統完全離線運作。",
    approach:
      "自動偵測印鑑位置並去除紙張背景，支援多印鑑與 PDF 全頁比對，產出差異熱圖，並內建離線授權機制。",
    outcome: "已銷售導入政府機關，在內網離線運作；以 Docker 交付，有端到端自動化測試把關。核心比對方法專利申請中。",
    tech: ["影像處理", "FastAPI", "離線授權"],
  },
  {
    title: "代書事務所案件管理系統",
    industry: "地政士／不動產",
    challenge: "買賣過戶要同時追流程進度、履保與代償金流、內部交辦，資料原本散落在各處。",
    approach:
      "以「案件」為中心設計資料結構與權限，客戶可以唯讀查詢進度；依實際使用情境寫成自動化情境測試，其中包含防詐的安全檢查。",
    outcome: "核心模組已完成，並在測試區和正式區驗證通過；支援 Docker 一鍵部署。",
    tech: ["NestJS", "PostgreSQL", "Next.js"],
  },
  {
    title: "不動產登記文件 AI 辨識與勾稽",
    industry: "地政／文件審查",
    challenge: "一疊掃描文件要人工分類、抄寫，再逐筆核對數字，而且資料不能上雲。",
    approach:
      "用地端視覺語言模型抽取欄位，再交給確定性的規則引擎，做跨文件一致性與稅額算術檢查，連少讀一位數的錯誤都能攔下來。",
    outcome: "全程可在內網離線執行，附驗證樣本集，可以重複測試。",
    tech: ["地端 VLM", "規則引擎", "Next.js"],
  },
  {
    title: "中小企業四合一營運系統（示範站）",
    industry: "貿易／批發／製造",
    challenge: "報價、訂單、出貨、收款在 Excel、LINE、紙本之間來回轉。",
    approach: "ERP、CRM、供應鏈與內部簽核放在同一套系統，內建負責人、業務、倉管、會計四種角色。",
    outcome: "示範站可以直接操作（資料皆為虛構）。",
    link: { href: "https://tuan.aixmoment.com/erp", label: "開啟示範站" },
    tech: ["Next.js", "PostgreSQL", "LINE 整合"],
  },
  {
    title: "產地與食品廠的網紅團購通路（示範站）",
    industry: "食品／產地直送",
    challenge: "網紅團購訂單量大，接單、出貨、開發票和分潤對帳都靠人工整理試算表。",
    approach:
      "團主負責推薦開團、拿分潤，不經手貨款；廠商仍是賣家，自己收款、出貨、開發票。消費者用 LINE 下單，系統自動計算分潤和對帳。",
    outcome: "示範站可以直接操作（資料皆為虛構）。",
    link: { href: "https://tuan.aixmoment.com", label: "開啟示範站" },
    tech: ["Next.js", "LINE 登入", "綠界金流"],
  },
  {
    title: "開放資料房市觀測儀表板",
    industry: "不動產",
    challenge: "實價登錄等政府開放資料量大又零散，很難直接拿來判斷。",
    approach: "整理 22 個縣市、360 多個鄉鎮市區的資料，自動標出五種市場訊號。",
    outcome: "已公開上線，可以直接瀏覽。",
    link: { href: "https://estate.aixmoment.com", label: "開啟儀表板" },
    tech: ["Astro", "開放資料", "Cloudflare"],
  },
];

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
    a: "依範圍而定。盤點後會給你書面的範圍、時程和固定報價，不會用模糊的人天計價。",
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
