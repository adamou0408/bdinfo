# 公司共用層：各網站的流量與詢問送到 biz（2026-11-29）

> 決策：Adam 2026-11-29「公司共用層」，見 `docs/strategy/shared-platform.md`。
> 程式：`src/lib/sites.ts`（白名單＋CORS）、`src/app/api/track/route.ts`、`src/app/api/inquiries/route.ts`、`src/app/t.js/route.ts`、`src/lib/tracker-script.ts`。測試：`tests/unit/shared-intake.test.ts`。

## 白名單
- 預設：`aixmoment.com`（含 www）、`biz`、`estate`、`parking`、`emo`、`tuan` 的 `.aixmoment.com`。
- 要加新網站：Render → `bizinfo` → Environment → `INTAKE_SITES` 填完整清單（逗號分隔，例如 `aixmoment.com,estate.aixmoment.com,…,new.aixmoment.com`），存檔後服務會重啟。不是 aixmoment.com 底下的網域一律忽略；`biz.aixmoment.com` 永遠在內。
- CORS：只有 `https://<白名單網域>`（無埠號、無路徑）會收到 `Access-Control-Allow-Origin`，值是原樣回傳的 Origin，從不回 `*`，也不允許帶憑證（credentials）。

## 1. 流量：每個網站加一行
放在每一頁的 `<head>`（Next.js 放 `app/layout.tsx`，用一般 `<script>` 或 `next/script` `strategy="afterInteractive"` 皆可）：

```html
<script src="https://biz.aixmoment.com/t.js" defer></script>
```

- 腳本約 1 KB：不放 cookie、不讀 localStorage；瀏覽器開 Do Not Track 或 Global Privacy Control 就什麼都不送。
- 首次載入送一次，SPA 換頁（pushState／replaceState／返回鍵）各送一次。只送路徑、來源網域（第一次）、utm_source、utm_campaign。
- 網站代號由瀏覽器的 Origin 決定，網站自己不用設定。不在白名單的 Origin 一律不記錄（仍回 204）。
- 和 biz 原本一樣：機器人不算、同一來源每分鐘 60 筆、保存 13 個月、訪客雜湊每天換鹽。

## 2. 詢問表單：POST 到 biz
```js
await fetch("https://biz.aixmoment.com/api/inquiries", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name, email, company, message,   // 必填：name、email 或 phone（擇一）、message（2–2000 字）；company 選填
    // 2026-11-29 起另可送 phone、industry（選填）；或只送 contact（有 @ 當 email，否則當電話）。舊格式照收，見 docs/handoff/trust-form.md
    website: "",                     // 蜜罐欄位：畫面上藏起來（不要用 type=hidden，用 CSS 移出畫面），使用者不會填
    attribution: { landingPath, referrer, utmSource, utmCampaign }, // 選填
  }),
});
// 201 成功；400 回 { errors: { 欄位: 訊息 } }；429 一小時內同一 IP 超過 5 次（回 { error } 可直接顯示）；403 網站不在白名單
```
- `source_site` 由 Origin 決定，不用送。（伺服器對伺服器、沒有 Origin 時，才看 body 的 `source_site`，也必須在白名單內。）
- 防濫用：蜜罐欄位（有值就回 201 但不寫入）、同一 IP 每小時 5 次（記在資料庫，跨網站合算）、欄位長度上限、JSON 只收 2000 字內的訊息。
- **個資告知照 biz 的表單**，放在送出按鈕下方：
  > 你留下的資料只用來回覆這次詢問和後續聯絡，回覆由 AI 協助撰寫，詳見 [隱私權說明](https://biz.aixmoment.com/privacy#inquiry)。
  
  biz 的隱私頁（#traffic）已加一句：公司其他網站的瀏覽紀錄與詢問也集中送到 biz 保存。各網站若有自己的隱私頁，加一句「流量統計與詢問由 biz.aixmoment.com 代為保存，說明見該頁」並連過去。

## 3. 各網站的 CSP 要加什麼
網站有 `Content-Security-Policy` 時（沒有就不用改）：

| 指令 | 加上 | 用途 |
|---|---|---|
| `script-src` | `https://biz.aixmoment.com` | 載入 `/t.js` |
| `connect-src` | `https://biz.aixmoment.com` | `/t.js` 送 pageview、表單送詢問 |

不用改 `img-src`、`form-action`（表單用 fetch 送，不是原生 form submit）。用 `strict-dynamic` 或 nonce 的網站，要給這個 `<script>` 加 nonce。
網站若設了 `Cross-Origin-Embedder-Policy: require-corp`，`/t.js` 已回 `Cross-Origin-Resource-Policy: cross-origin`，不用另外處理。

## 4. AI 怎麼讀
- `GET /api/traffic/weekly`（Bearer `INTAKE_API_TOKEN`）：原有的總數不變；新增 `thisWeek.sites` / `lastWeek.sites`，每站一筆 `{ site, pageviews, visitors, topPages, referrers, inquiries }`。總表的 `topPages` 對 biz 以外的網站加上網域前綴（例如 `tuan.aixmoment.com/`）；`noteViews` 只算 biz 的文章。
- `GET /api/inquiries?status=new`：每筆多了 `sourceSite`；可加 `&source_site=tuan.aixmoment.com` 只看單一網站。
- 後台首頁「本週流量」卡多了「各網站」表格（截圖：`shared-intake-dashboard-390.png`、`-1280.png`，本機測試資料）。

## 5. 資料庫
- migration `0005_shared_intake`：只新增 `page_views.site`、`inquiries.source_site`（預設 `biz.aixmoment.com`，舊資料都是 biz）和索引 `page_views(day, site)`。

## 驗證紀錄（2026-11-29）
- jest 全過、tsc、lint、next build。
- 本機 next dev＋Postgres，curl 帶 Origin：白名單網站 → 204／201＋ACAO；`https://evil.com`、`https://x.aixmoment.com` → track 不記錄、無 ACAO，inquiries 403；同一 IP 第 6 次詢問 → 429。
- Playwright 真瀏覽器：假的 tuan 頁面嵌入 `/t.js`，首頁＋pushState 換頁各記一筆、utm 有記；開 DNT 時一筆都不送。

## 各網站接上清單（給各 repo 的 AI）
| 網站 | 要做的事 |
|---|---|
| aixmoment.com（官網） | `<head>` 加一行 `/t.js`；有 CSP 就加上表；若有聯絡表單改送 biz 詢問 API（或保留 mailto）。 |
| estate／parking／emo | 同上；表單照第 2 節送。 |
| tuan（團圓，yuanxin repo） | 同上；CSP 若在 `next.config` 的 headers 設定，`script-src`、`connect-src` 各加 `https://biz.aixmoment.com`。詢問主要走 LINE，網頁表單有的話再接。 |
| 新網站 | 先把網域加進 `INTAKE_SITES`（或請 AI 改 `DEFAULT_SITES`），再照上面做。 |
