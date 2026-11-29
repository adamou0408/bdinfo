# 交接：bdinfo 市場開拓工具（工作階段 keen-goldberg，2026-11-29）

## 任務是什麼
負責人 Adam 的目標：**由 AI 主導推進這個軟體，他只花很少的注意力**。
- 專案：替傳統產業找客戶、經營內容的工具（Next.js 14、Prisma、PostgreSQL），加上對外接案網站 `biz.aixmoment.com`。
- 規則：先讀 `CLAUDE.md`。
  - 只有負責人能做的事，一律寫進 `docs/OWNER-TODO.md`。
  - 祕密不在對話中索取。
  - 對外文案不捏造。
  - 畫面改動要實際跑起來截圖確認。

## 已完成（已合併到 main：[adamou0408/bdinfo#2](https://github.com/adamou0408/bdinfo/pull/2)，merge commit `00446c5b`）
- 名單改接經濟部商工登記 API（真實資料），去重後寫入 CRM。
- 排程器（`src/instrumentation.ts` → `instrumentation-node.ts`）用 `ENABLE_SCHEDULER=true` 開啟。
- 對外網站：`/` 首頁、`/portfolio`、`/privacy`、sitemap、robots、JSON-LD。
  - GA4 和 Clarity 由 env 的 ID 控制，只在公開頁面載入。
  - 作品內容在 `src/content/site.ts`。
  - 作品全部已授權；印鑑比對可以寫「已導入政府機關」，但不寫機關名稱。
- 資安修正：
  - 公開的個資查詢 API 原本會列出整份 CRM 名單。
  - 手動新增客戶時，聯絡資訊原本是明文存放。
  - 正式環境沒有 `ENCRYPTION_KEY` 時，原本會每次隨機產生金鑰，重啟後資料就解不開。
- 部署：
  - `render.yaml`（Render 新加坡，web 加 PostgreSQL）。
  - `scripts/start.sh`：migrate deploy → 建立第一個管理員 → 啟動服務。
  - `/api/health` 健康檢查。
  - 已在本機用空的 PostgreSQL 16 跑過完整的正式流程。
- AI 貼文改用 `claude-opus-5-5`（effort low），加上文案檢查 `lintCopy`。
- 文件：
  - `docs/OWNER-TODO.md`
  - `docs/keys-guide.md`（每個帳號、金鑰的 step by step）
  - `docs/deploy.md`
  - `docs/business-status-and-roadmap.md`
  - `docs/design-review/`
- 驗證：jest 23 passed，tsc 和 next build 都通過。

## 負責人已做的決定（2026-11-29）
- A1 網址用 `biz.aixmoment.com`。
- A2 部署在 Render 新加坡。Zeabur 已排除：兩次被入侵，12/31 停止營運。
- A3 作品全部授權。
- A4 隱私申請同意人工處理，15 天內回覆。
- 金鑰申請的每一步都要給 step by step，指南在 `docs/keys-guide.md`。

## 卡在瀏覽器的步驟（`docs/keys-guide.md` 第 1～3 段，都還沒做）
1. Render → New → Blueprint → `adamou0408/bdinfo`（main）。`ADMIN_INITIAL_PASSWORD` 由負責人自己在畫面上填。
2. Cloudflare DNS：CNAME `biz` → `bizinfo.onrender.com`，設成 **DNS only**。
3. 用 adam@aixmoment.com 登入 → 刪掉 `ADMIN_INITIAL_PASSWORD` → 把 `ENCRYPTION_KEY` 存到負責人的密碼管理器。

**注意**：用瀏覽器操作，需要的是**負責人自己已經登入的 Chrome**，也就是負責人電腦上連線中的 Claude in Chrome 擴充功能。
- 雲端容器裡的無頭瀏覽器沒有登入他的 Render、Cloudflare，不能代替。
- 密碼、2FA、付款、企業驗證，一律由負責人親手操作。

第 4～8 段（Anthropic、Cal.com、GA4、Search Console、Clarity）也是瀏覽器步驟，指南裡都寫好了。

## 下一步（路線圖）
1. 負責人說「第 3 段好了」後：
   - 確認 https://biz.aixmoment.com/api/health 正常。
   - 用 `POST /api/leads/ingest` 或等排程，跑第一次真實名單匯入。
2. **LINE 串接（P1，還沒開始）**：
   - 在 CRM 一鍵用 LINE 跟進客戶；LIFF 詢問表單；退訂機制（spec US-PC-001）。
   - 需要負責人完成第 9 段，並新增 `LINE_CHANNEL_SECRET`、`LINE_CHANNEL_ACCESS_TOKEN`（`render.yaml` 和 `.env.example` 都要列）。
   - 可以參考 `adamou0408/yuanxin` 已經做過的 LINE 串接，但要守那個 repo 的規則：不讀負責人的 Drive 和 Gmail。
3. 政府決標資料源，加上「近期得標」標籤。
4. FB、IG、Threads 實際發文和互動數據回收。Meta 審核要好幾週，送審資料由 AI 準備（第 10 段）。
5. aixmoment.com 主站加一個連到 biz 的連結（在 `aixmoment/aixmoment.github.io` repo）。

## 還沒解決、要留意的事
- **機密**：data-nexus 和 mrpps 裡涉及負責人任職公司的內容（公司名稱也不能寫出來）、sealcompare 的專利交底書、vlm 的標案文件、pplrelation 的戶籍謄本樣本，**絕不能**放上公開網站。這個 repo 是 public。
- 成效數字和客戶證言還沒有（OWNER-TODO C1）；Logo 和形象照也還沒有（C2）。
- `Dockerfile` 預期的是 standalone 輸出，但 `next.config.mjs` 沒有設定 `output: "standalone"`。Render 用的是 Node runtime，沒有受影響；要改用 Docker 部署時再修。
- `render.yaml` 的方案名稱（starter、basic-256mb）參照 yuanxin 的寫法。第一次同步前，要在 Render 畫面上確認名稱和費用。
