# 交接：詢問表單精簡＋文章結尾「哪些情況不適合找我們」（2026-11-29）

> 依據：`docs/strategy/sales-psychology.md`（分支 `claude/festive-gauss-41mzig`）「可信度與雙面訊息」「風險逆轉要可兌現」「表單 4 欄」。主工作階段 session_01W8bP5H3jTk4rD9A9KWFyuU 交辦。

## 做了什麼
| 項目 | 內容 | 位置 |
|---|---|---|
| 表單 4 個必填 | 稱呼、Email 或電話（同一欄，擇一）、行業（下拉，含「其他」）、一句話說想解決的事。公司名稱從畫面拿掉（API 仍收）。表單上方兩行：「1 個工作天內回覆」「第一次 30 分鐘線上盤點，不推銷」。空白欄位在畫面上先擋，四個錯誤一起顯示 | `src/components/site/inquiry-form.tsx` |
| API 向下相容 | 必填只剩 name、email 或 phone（擇一）、message（下限 5→2 字，比以前寬）。新增選填 `phone`、`industry`、`contact`（有 @ 當 email，否則當電話；已帶 email/phone 時忽略）。舊格式 `{ name, email, company, message }` 與多出來的欄位照收；錯誤 key 舊格式照舊（email），用 contact 送的回在 contact | `src/lib/validations.ts`、`src/services/inquiry.ts` |
| 寫進 CRM | 只留電話也能建名單：電話只比數字算 HMAC 標籤 `phoneh:…`（和 `emailh:` 一樣用來去重），電話加密存進 contactInfo；行業寫到 `leads.industry`（併入既有名單時只補空的）。`GET /api/inquiries` 每筆多 `phone`、`industry`（新增欄位，舊讀取端不受影響） | `prismaInquiryStore.save`、`listInquiries` |
| 文章結尾共用區塊 | 「哪些情況不適合找我們」3 點（24 小時駐點維運、一次性小改、要求保證營收成長）＋一個按鈕「填詢問表單」→ `/#contact`（有 campaign 帶 utm）。取代原本文章頁的行動區，所有文章自動套用 | `src/components/site/not-a-fit.tsx`、`src/app/notes/[slug]/page.tsx` |
| 隱私頁 | 詢問收集的資料改成「稱呼、email 或電話、行業、想解決的事」 | `src/app/privacy/page.tsx` |
| 沒加價格 | 起價區間等 Adam 在決策單定。第 2 點的預算數字由 `SMALL_JOB_BUDGET_TWD` 控制：`null`（現在）時寫「只改一個欄位、一張報表的一次性小改」，不在正式站露出 `{{待補}}`；填數字後自動變「預算在 N 元以下的一次性小改」 | `not-a-fit.tsx` |
| 起價（2026-11-30 補） | Adam 定 15 萬元起（含稅，含安裝與教育訓練）、3 萬元以下小改不接。`SMALL_JOB_BUDGET_TWD = 30000` 與起價一行 `STARTING_PRICE_LINE` 移到 `src/lib/pricing.ts`；文章結尾在按鈕上方、首頁在「合作流程」下方各一行，文字相同 | `src/lib/pricing.ts` |

## 量法（sales-psychology.md 第 4、5 項）
- 文章閱讀→填表比例：上線日前後各 4 週，用 `GET /api/traffic/weekly` 的 `noteViews` 與有 `noteSlug` 的詢問數比較；樣本小，只看方向。
- 符合目標客群的詢問比例：看詢問的 `industry` 與訊息，AI 回覆時記在互動 summary。

## 驗證（2026-11-29）
- `npx tsc --noEmit`、`npm run lint`、`npx jest`（16 套件、187 個測試，新增：舊格式跨站 201＋ACAO＋sourceSite、多餘欄位不擋、contact 分流、擇一必填與錯誤 key、只留電話的名單去重與加密、文章區塊 3 點＋1 連結＋沒定預算時不出現佔位字）、`npm run build` 全過。
- 本機 Postgres＋`next dev`：curl 帶 `Origin: https://aixmoment.com` 送舊格式 → 201、ACAO 正確、`sourceSite=aixmoment.com`；Playwright 空白送出四欄錯誤、填好送出看到「已收到」，同一支電話送多次併成一筆名單（`phoneh:` 標籤、行業=餐飲）；390／1280 無橫向捲動。
- 截圖：`docs/design-review/trust-form/`（`home-form-*`、`home-form-errors-*`、`home-form-done-*`、`note-not-a-fit-*`，各 390／1280）。

## 其他
- jest 新增 `tsconfig.jest.json`（只把 jsx 改成 react-jsx），讓元件可以用 `renderToStaticMarkup` 測。
