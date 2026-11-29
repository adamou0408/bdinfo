# 交接：作品依產品線分組（2026-11-29）

子工作階段 `biz ▸ 主1 ▸ 建置：作品依產品線分組`，分支 `claude/festive-gauss-41mzig-portfolio-lines`。

## 改了什麼
- `src/content/site.ts`：原本 6 張「挑戰／做法／現況」案例卡（`FEATURED_CASES`）改成 `PRODUCT_LINES`，順序是：
  1. **地政／代書**：印鑑比對（已上線）、代書事務所案件管理（可示範）、登記文件 AI 辨識與勾稽（可示範）、繼承系統表（原型）
  2. **傳產網站與數據**：停車場招商網站（已上線，parking.aixmoment.com）、開放資料房市觀測站（已上線，estate.aixmoment.com）
  3. **中小企業產品**：團購通路平台（可示範，tuan.aixmoment.com）、中小企業營運系統（可示範，tuan.aixmoment.com/erp）
  4. **AI 應用**：心靈健身房（已上線、試點、邀請制，emo.aixmoment.com）、收納 App（原型）
- 每個作品只寫：做什麼、現況標籤（已上線／可示範／原型）、一句事實補充、示範網址。沒有數字、沒有客戶名稱。
- 首頁 `/`「實際作品」區：四條產品線各一個區塊，列出作品名、一句話和現況標籤；整區只有一個行動「看全部作品」。
- 作品頁 `/portfolio`：上方產品線跳轉，下面依產品線分段顯示卡片；後台建立的公開案例放在最後的「客戶案例」段（沒有就不顯示）。
- `src/components/site/site-chrome.tsx`：新增 `WorkCard`、`StatusBadge`；舊的 `CaseCard` 留給後台案例用。
- `package.json` 新增 `"test": "jest"`（原本沒有 test 指令）；新增 `tests/unit/site-content.test.ts`：檢查產品線順序、emo 在 AI 應用且已上線、文案無誇大詞與無來源數字、示範網址都在 aixmoment.com、不含排除項目。
- 沒有動名單來源與 ingest 相關程式。

## 驗證
- `npx tsc --noEmit` 通過；`npm test` 5 個 suite、28 個測試通過；`npm run build` 通過。
- 實際跑 `next dev`（本機 PostgreSQL），390px 和 1280px 都沒有水平捲動。

## 截圖（deviceScaleFactor 2）
- `docs/design-review/lines-home-390.png`、`lines-home-1280.png`
- `docs/design-review/lines-portfolio-390.png`、`lines-portfolio-1280.png`

## 待 Adam 決定
1. **總覽表裡沒放上網站的作品**：麻將教學 hule、旅遊 App airticket、門診地圖 docterserch（都不是 AI，也不是對傳產的產品）、aixmoment.com 官網（對創作者）、req 框架、兒童系統設計漫畫書。建議維持不放，讓 biz 網站只講對傳產與中小企業有用的東西。
2. **印鑑比對「核心比對方法專利申請中」**：沿用你之前 commit 的寫法。若申請號或公開日之後確定，要不要改寫成具體狀態？
3. **心靈健身房的連結**：目前直接連 emo.aixmoment.com；網站是邀請制，訪客點進去可能看不到內容。要不要改成「申請試用」的說明，或維持現狀？
4. **團購平台與營運系統共用 tuan.aixmoment.com 網域**：對外是兩個產品，日後是否要分開網域。
