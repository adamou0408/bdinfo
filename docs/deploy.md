# 部署：biz.aixmoment.com

## 部署平台比較（2026-11 查證）

| 選項 | 適合度 | 說明 |
|---|---|---|
| **Render 新加坡（建議）** | ⭐⭐⭐ | 你的團圓示範站已經在用：同一個帳號、同一種 Blueprint 管理方式、同一套 Cloudflare DNS 做法，維運不用學新東西。有代管的 PostgreSQL 和自動 HTTPS。排程需要服務一直開著，所以要用**付費入門方案**（免費方案閒置會休眠，排程就不會跑） |
| Fly.io | ⭐⭐ | 你的印鑑比對 demo 在用，有亞洲機房。但 2026 年的比較文章指出它的事故次數是三家裡最多的 |
| Railway | ⭐⭐ | 最容易上手，但 2026 年 5 月有一次大型中斷 |
| GCP Cloud Run（台灣 asia-east1） | ⭐ | 資料可以留在台灣，但服務會縮到 0、排程要另外接 Cloud Scheduler，資料庫 Cloud SQL 也比較貴，設定量多 |
| 自己租 VPS＋Docker | ⭐ | 最便宜，但主機更新、備份、資安都要自己顧，違背「你只花少量注意力」的目標 |
| **Zeabur** | ❌ **不能用** | 2026 年 8 月、10 月兩次遭入侵，外洩約 320 萬筆環境變數（含 API 金鑰），已宣布 **2026/12/31 停止營運** |

> ⚠️ 如果你曾經在 Zeabur 存放任何密碼或 API 金鑰（Anthropic、OpenAI、資料庫等），請**全部撤銷並重新產生**。只建立新金鑰不會讓舊的失效，舊的一定要另外撤銷。

各平台的價格請以官網為準，這份文件不寫價格。

## 已經準備好的部分（AI 已完成並在本機驗證過）
- `render.yaml`：新加坡的 web 服務加 PostgreSQL，網域 biz.aixmoment.com，金鑰由 Render 產生。
- `scripts/start.sh`：啟動時依序執行：套用資料庫 migration → 資料庫是空的就建立第一個管理員 → 啟動服務。
- `/api/health`：健康檢查，資料庫連不上就回 503，Render 會判定這一版部署失敗。
- 已在本機用全新的空資料庫跑過正式流程，以下都正常：
  - 建表、建立管理員、登入
  - 加密存放聯絡資訊
  - 重新啟動後不會重複建立管理員，加密資料也能解開

## 你要做的步驟（約 15 分鐘）
1. 回覆「部署 OK」，AI 會開 PR 把這個分支合併到 `main`。
2. Render → **New → Blueprint** → 選 `adamou0408/bdinfo` → Apply。
   - 第一次同步會請你填三個值，都**直接填在 Render 畫面上，不要貼到對話裡**：
     - `ADMIN_INITIAL_PASSWORD`：後台登入密碼，至少 12 個字元。
     - `ANTHROPIC_API_KEY`：AI 寫貼文用，可以之後再填。
     - `NEXT_PUBLIC_BOOKING_URL`：預約連結，可以先留空，按鈕會先開 email。
3. Cloudflare → aixmoment.com → DNS → 新增 CNAME：`biz` → `bizinfo-j3z8.onrender.com`，設成 **DNS only（灰色雲朵）**，做法和 tuan 一樣。
4. 部署完成後：
   - 用 adam@aixmoment.com 加上剛才設定的密碼登入 `/login`。
   - 回 Render 刪掉 `ADMIN_INITIAL_PASSWORD`。
   - 把 Render 產生的 `ENCRYPTION_KEY` 複製一份到密碼管理器。這把金鑰遺失的話，加密的聯絡資訊就再也解不開。
