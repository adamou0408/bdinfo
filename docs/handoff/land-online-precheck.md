# 交接：地政「線上申辦前文件檢查」需求測試（文章草稿＋示範頁）

- 分支：`claude/land-online-precheck`
- 類型：建置（子工作階段，父工作階段為 biz ▸ 主1 `session_01W8bP5H3jTk4rD9A9KWFyuU`）
- 日期：2026-11-29（Adam 決策單選定）

## 做了什麼
1. **文章草稿** `src/content/notes/online-filing-precheck.md`（`draft: true`、`campaign: land-online`）。
   - 新增最小草稿支援（`src/content/notes.ts`）：`draft: true` 的文章不在 `/notes` 列表、首頁、sitemap，`/notes/<slug>` 回 404（`dynamicParams = false`）。`getDraftNotes()` 只給測試用。
   - 新增 `campaign` 欄位：文末按鈕連到 `/?utm_campaign=land-online#contact`，詢問表單的 attribution 會帶 `utmCampaign: land-online`。
   - 內容只引用：內政部 114.11.19 台內地字第1140266576號公告（修正全程網路申請登記項目，114.12.1 實施，16 項；全程網路申請得免提出權利書狀或以電子產權憑證替代）。原文取自 https://w3.land.gov.taipei/Query/Law/MonLaw/PDF/114/11411.pdf 第 7–8 頁（AI 已自行解析 PDF 文字核對）。電子產權憑證只寫公告內的那句，其他（開辦日期等）沒查證，不寫。
2. **示範頁** `/demo/land-precheck`（`src/app/demo/land-precheck/page.tsx`、資料 `src/content/demo-land-precheck.ts`）：虛構的買賣移轉案，6 份文件 → 讀出欄位 → 跨文件核對＋印章比對 → 紅 2／黃 2／綠 4。靜態、不接模型；`robots: noindex, nofollow`，不在導覽、不在 sitemap。
3. **合夥人審閱稿** `docs/outreach/land/online-precheck-draft.md`（純文字，附 5 個請他看的問題）。

## 驗證
- `jest` 14 suites / 143 tests 通過（新增 draft 測試、示範頁核對邏輯測試）；`tsc --noEmit` 通過；`next lint` 只有原本 scheduler.ts 的 1 個警告。
- `next dev` 實測：`/demo/land-precheck` 200 且有 noindex；`/notes/online-filing-precheck` 404；`/notes`、首頁、sitemap 都沒有這篇。
- 截圖看過（390px、1280px，無水平捲動）：示範頁（第一版 390px 表格被切，已改成每欄位一張卡片）；文章頁（暫時改 `draft: false` 在本機看排版與 CTA 連結，已改回）。

## 接下來
- Adam 把審閱稿轉給合夥人（OWNER-TODO L2）。回饋後：改稿 → 把 `draft: true` 拿掉就會上線（列表、sitemap、首頁自動出現）。上線前要把內文的外部來源連結規則確認一次：已發布文章的測試只允許連到 aixmoment.com，上線時需放寬到 gov.tw／gov.taipei，或把來源改成純文字。
- 測需求的訊號：`/demo/land-precheck` 的流量（第一方統計）與 `utmCampaign = land-online` 的詢問數。
