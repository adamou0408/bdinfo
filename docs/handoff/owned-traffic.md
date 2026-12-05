# 自有流量：文章區 /notes 與第一方流量統計（2026-11-29）

> 子工作階段「主1-建11」（父：主1）。背景：`docs/flywheel/GOAL.md`「兩個飛輪」第 2 條，Adam：「沒有自身流量，就很難有穩定的兌現能力」。

## 做了什麼

### 1. 文章區
- 列表 `/notes`、文章頁 `/notes/[slug]`，建置時從 `src/content/notes/*.md` 產生靜態頁，不需要資料庫或 CMS。
- 讀檔與驗證：`src/content/notes.ts`（frontmatter 缺欄位、日期格式錯、產品線不對、檔名不合規，**建置直接失敗**，不會上線壞文章）。
- Markdown 轉換：`src/lib/markdown.ts`，自己寫的極簡版（`##`／`###`、段落、`-`／`1.` 清單、`>`、`**粗體**`、`[連結](網址)`、`` `code` ``），原始 HTML 一律跳脫，連結只接受 `https://`、`/`、`#`、`mailto:`。沒有新增套件。
- 文章頁：Article JSON-LD、canonical、OpenGraph；文末一個行動「預約 30 分鐘流程盤點」→ `/#contact`，下面註明「（AI 協助撰寫）」。
- 入口：頁首加「文章」（手機也看得到）；首頁在「合作流程」和「常見問題」之間加「實務筆記」段，顯示最新 3 篇，該段唯一的行動是「看全部文章 →」。
- sitemap 加 `/notes` 和每一篇文章。

### 2. 首批 6 篇（每篇 600–1,000 字，測試會檢查字數、禁用詞、連結網域）

| 檔名（slug） | 標題 | 產品線 |
|---|---|---|
| `quotation-versioning` | 報價單改到第三版，客戶卻拿第一版來對帳：三個不用買軟體的規則 | 傳產實務 |
| `seal-check-before-filing` | 送件前核對印章的五個步驟：從找位置到看細節 | 地政／代書 |
| `gift-registration-five-checks` | 贈與登記送件前，把整疊文件並排對這五處 | 地政／代書 |
| `performance-review-first-sentence` | 績效面談的第一句話：先講事實，再問對方遇到什麼 | AI 應用 |
| `line-group-orders` | LINE 群組接單不漏單：一張六欄的共用試算表 | 中小企業產品 |
| `open-data-housing-dashboard` | 用政府公開資料做房市儀表板：我們定下的兩條規矩 | 傳產網站與數據 |

- 素材是 `docs/outreach/social/plan.md` 第 4 節的 6 篇貼文。事實只用作品總覽和公開資料；房市觀測站的「實價登錄＋戶政人口」「五種訊號」「社區成交少於 3 筆不算中位數」已在 estate.aixmoment.com 首頁與指標說明頁核對過（2026-11-29）。
- 和貼文草稿不同的地方：印鑑那篇改成「人工核對的五個步驟」，產品只在最後一句帶過；拿掉「專利申請中」「導入政府機關」；emo 那篇拿掉「練習內容不會保存」（找不到公開來源），改寫「目前在試點、採邀請制」；房市那篇不放連結（每篇只有文末一個行動）。
- 地政兩篇都寫「以承辦的地政事務所為準」，產品各只有一句；測試會檢查。

### 3. 第一方流量統計
- 前端：`src/components/site/page-view.tsx`，放在 `SiteFooter`（所以只在公開頁面），每次換頁用 `sendBeacon` 送 `POST /api/track`：路徑、referrer（第一頁才送）、utm_source、utm_campaign。瀏覽器開 DNT／GPC 就不送。
- 後端：`src/services/traffic.ts` + `src/app/api/track/route.ts`（一律回 204）。
  - 擋機器人：User-Agent 空的、太短的、含 bot／crawl／spider／headless／curl／python／facebookexternalhit 等的都不記。
  - 只存：日期（台北）、路徑（不含參數）、referrer 網域、utm 兩個值（清理成小寫英數）、裝置大類、訪客雜湊。後台、登入、API 路徑不記。
  - 訪客雜湊 = SHA-256(當日隨機鹽 | IP | UA)。鹽存在 `traffic_salts`，每天一組，寫入時刪掉其他日子的，所以**隔天起連我們也算不回同一個人**，只能算當日不重複訪客。IP 原值不落地。
- 詢問歸因：瀏覽時在 sessionStorage（`bd_attr`）記下這次的進站頁、referrer、utm、最後讀過的文章；送詢問表單時一起送，清理後存到 `inquiries` 的新欄位。格式不對就整段丟掉，不會擋住送出。
- 「文章帶來的詢問」= 這次瀏覽讀過文章（`note_slug` 有值）或從文章頁進站（`landing_path` 以 `/notes/` 開頭）的詢問。
- 後台首頁加「本週流量」卡（`src/app/dashboard/traffic-card.tsx`）：訪客、瀏覽頁數、文章瀏覽、文章帶來的詢問（各附上週數字），熱門頁面、來源網域、utm_source 各前 5 名。
- 隱私頁新增「網站流量統計」段（`/privacy#traffic`），原本的 GA4／Clarity 說明保留為條件段（有設 ID 才顯示）。

### 4. Migration
- 只新增 `prisma/migrations/0004_owned_traffic/migration.sql`：
  - `ALTER TABLE inquiries ADD COLUMN landing_path, referrer_host, utm_source, utm_campaign, note_slug`（都可為 NULL，舊資料不受影響）
  - `CREATE TABLE page_views`（索引：`day`、`day+path`）
  - `CREATE TABLE traffic_salts`
- 部署時 `scripts/start.sh` 會跑 `prisma migrate deploy`。

### 5. render.yaml
- buildFilter 原本忽略 `"*.md"`；如果 Render 的萬用字元會跨目錄比對，只新增文章的 commit 不會觸發部署。改成明列根目錄的 4 個 .md 和純文件資料夾（specs、intake、personas、reviews、conflicts、examples）。**第一次只加文章的 commit 合併後，確認 Render 有自動部署**；沒有的話檢查 Blueprint 是否已同步。

## AI 給的接口

```
GET https://biz.aixmoment.com/api/traffic/weekly
Authorization: Bearer <INTAKE_API_TOKEN>
```
回傳 `thisWeek`、`lastWeek`（台北時間週一到週日），各有：`pageviews`、`visitors`（每天不重複訪客加總）、`daily[]`、`topPages[]`、`referrers[]`（沒有 referrer 的算「（直接進站）」）、`utmSources[]`、`devices[]`、`noteViews`、`inquiries`、`inquiriesFromNotes`。沒帶 token 時改用後台登入的 session（給後台卡片用）；token 錯誤回 401。

每週飛輪檢查時拉一次，把「訪客、文章瀏覽、文章帶來的詢問」三個數字寫進週報。

## 之後 AI 怎麼新增一篇文章

1. 在 `src/content/notes/` 新增一個檔案，檔名就是網址：小寫英文、數字和 `-`，例如 `invoice-matching.md` → `/notes/invoice-matching`。
2. 檔案開頭放 frontmatter，然後空一行寫內文：
   ```
   ---
   title: 出貨單和發票對不起來：月底對帳前先做的三件事
   description: 一句話說明這篇解決什麼問題，120 字內（列表和搜尋結果會顯示）。
   date: 2026-12-06
   tags: [對帳, 傳產實務]
   line: general
   ---

   第一段寫讀者的處境或一個具體事實……

   ## 小標題
   ```
   - `line` 只能是 `general`（傳產實務）、`land`（地政／代書）、`web-data`（傳產網站與數據）、`smb`（中小企業產品）、`ai`（AI 應用）。
   - 內文不用寫 h1（標題會自動放）；用 `##` 當小標。
3. 寫作規則（測試會擋一部分）：
   - 600–1,000 字；禁用詞見 `src/services/content-generator.ts` 的 `BANNED_WORDS`；沒有來源的百分比不要寫（或寫 `{{待補}}`）。
   - 不寫客戶、機關、競品、Adam 任職公司的名稱；事實只用 `docs/portfolio-overview.md` 和查得到的公開資料，不捏造客戶或數字。
   - 內文不放行動呼籲（文末已經有一個「預約 30 分鐘流程盤點」）；連結只能連到 aixmoment.com、站內，或當資料來源引用的政府網站（gov.tw，文末「資料來源：」）。
   - 地政文章只講實務，產品最多一句，並寫「以承辦的地政事務所為準」。
   - 文末的「（AI 協助撰寫）」頁面會自動加，不用寫在檔案裡。
   - 給一般上班族、要導到心靈健身房的文章：frontmatter 加 `audience: emo`、`situation: <預填情境，一句話>`、`campaign: emo-season`，`line: work`。文末自動換成「先跟 AI 練一次」（`emo-cta.tsx`），不顯示 biz 起價；字數 1,200–1,800，內文不放心靈健身房連結。
4. 檢查：`npx jest tests/unit/notes.test.ts`（字數、禁用詞、連結、地政規則）和 `npm run build`（frontmatter 錯誤會讓建置失敗）。
5. 開分支、commit、合併到上線分支。Render 自動部署後，文章會出現在 `/notes`、首頁「實務筆記」（最新 3 篇）和 sitemap。
6. 貼到粉專時，連結加 `?utm_source=facebook&utm_campaign=w<週>p<篇>`，後台和週報就看得到是哪一篇帶來的。

## 驗證（2026-11-29）
- `npx tsc --noEmit` 通過；`npx jest` 13 個測試檔、130 個測試全過（新增 `tests/unit/traffic.test.ts`、`tests/unit/notes.test.ts`，`inquiry.test.ts` 補歸因）；`npm run build` 通過，6 篇文章預先產生成靜態頁，sitemap 含 6 篇。
- 本機 PostgreSQL 16 跑 `prisma migrate deploy`（0001–0004）＋ `next dev`，Playwright 實際操作：
  - 手機與桌機各模擬一位讀者：帶 `utm_source=facebook&utm_campaign=w1p1`、referrer 為 m.facebook.com 進 `/notes` → 點進文章 → 按文末按鈕到首頁表單 → 送出。
  - `page_views` 每頁一筆（共 6 筆），只有路徑、網域、utm、裝置、雜湊，沒有 IP；`traffic_salts` 只有今天一筆；兩筆詢問都記到 `landing_path=/notes`、`referrer_host=m.facebook.com`、`utm_source=facebook`、`note_slug=line-group-orders`。
  - Googlebot UA 的瀏覽沒有寫入。390／1280 都沒有橫向捲動，主控台沒有錯誤。
  - `GET /api/traffic/weekly`：正確 token 200、錯誤 token 401、無 token 無登入 401。
- 截圖：`docs/design-review/notes/`（`notes-list-*`、`note-page-*`、`dashboard-traffic-*` 各 390／1280，`home-notes-section-1280`）。
- 沒有新增 middleware，新程式都跑在 Node runtime，沒有 edge runtime 的 import 問題。

## 已知限制與後續

> 2026-11-29 更新：下面第 2–4 條已由「主1-建13」補上，見 `docs/handoff/traffic-tail.md`。

- 一週訪客是每天不重複訪客的加總，同一人跨日來會算多次（為了不跨日追蹤，刻意這樣做）。
- `page_views` 沒有自動清除；資料不含個資，量大時再加保留期限（例如 400 天）到每日清除排程。
- 既有的 `SessionProvider` 包在根 layout，公開頁也會呼叫 `/api/auth/session`，產生 next-auth 的 csrf／callback cookie（功能性，和這次的統計無關）。之後可以把 `SessionProvider` 移到 `/dashboard` 和 `/login`，讓公開頁完全不設 cookie。
- `/api/track` 沒有頻率限制；有人灌假資料時，再加每個雜湊每分鐘上限。
