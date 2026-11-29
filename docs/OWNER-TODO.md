# 🙋 Adam 待辦清單（AI 會持續維護）

> AI 主導推進，這份清單只放**只有你能做**的事。完成後打勾，或直接在對話中說「X 做好了」，AI 就會接手後續。
> **所有金鑰都不要貼在對話裡**。AI 會跳出安全表單向你索取，或者你直接填到部署主機的環境變數。

最後更新：2026-11-29（第 3 輪）

## A. 決策
- [x] **A1 品牌定位**：用 `biz.aixmoment.com`（2026-11-29 決定）
- [ ] **A2 部署位置**：AI 建議用 **Render 新加坡**，比較和理由見 `docs/deploy.md`。
  - Zeabur 已經兩次被入侵，12/31 停止營運，不能用。
  - 回覆「部署 OK」就照 `docs/deploy.md` 的步驟進行。
- [x] **A3 作品授權**：全部授權（2026-11-29）。
  - 印鑑比對標明「已導入政府機關」，不寫機關名稱。
  - 新增團購通路案例。
- [x] **A4 隱私申請處理**：同意。收到申請後，15 天內用 email 確認身分再回覆（2026-11-29）

## ⚠️ 資安提醒
- [ ] 如果曾在 Zeabur 存放任何 API 金鑰或密碼，請全部**撤銷**後重新產生。Zeabur 2026 年 8 月、10 月外洩了環境變數；只建新金鑰不會讓舊的失效。

## 部署步驟（A2 確認後）
- [ ] P1：Render → New → Blueprint → `adamou0408/bdinfo`，在畫面上填 `ADMIN_INITIAL_PASSWORD`，至少 12 字元。
- [ ] P2：Cloudflare DNS 新增 CNAME：`biz` → `bizinfo.onrender.com`，設成 DNS only（灰色雲朵）。
- [ ] P3：第一次登入後，刪掉 `ADMIN_INITIAL_PASSWORD`；把 `ENCRYPTION_KEY` 存一份到密碼管理器。

## B. 申請帳號與金鑰（依優先順序）
| # | 項目 | 去哪裡申請 | 用途 | 狀態 |
|---|---|---|---|---|
| B1 | Anthropic API Key | console.anthropic.com → API Keys | AI 產生貼文、週報 | ☐ |
| B2 | LINE 官方帳號＋Messaging API Channel | LINE Official Account Manager → 開啟 Messaging API；LINE Developers Console 取得 Channel secret 和 access token | 客戶從 LINE 詢問、CRM 跟進 | ☐ |
| B3 | Meta 開發者 App（FB 粉專＋IG 專業帳號＋Threads） | developers.facebook.com → 建立 App → 加入 Pages、Instagram、Threads 產品 | 自動發文、互動數據 | ☐ |
| B3-1 | Meta App Review（**審核期長，請提早送**） | 同上 → App Review | 讓發文權限可以正式上線 | ☐ |
| B4 | 網域 DNS | Cloudflare（aixmoment.com） | 已併入上面的部署步驟 P2 | → P2 |
| B5 | Google Search Console＋GA4 | search.google.com/search-console、analytics.google.com | SEO 與流量 | ☐ |
| B6 | Microsoft Clarity | clarity.microsoft.com（免費） | 熱點圖、操作錄影 | ☐ |
| B7 | 預約工具：Cal.com（免費），或沿用 aixmoment.com/contact | cal.com | 「約 30 分鐘視訊」按鈕 | ☐ |

## C. 內容素材（只有你有）
- [ ] C1：2～3 個可公開的真實案例數字，或客戶證言。AI 草稿中標 `{{待補}}` 的地方就是要你補的。
- [ ] C2：一張專業形象照或公司 Logo（沒有的話，AI 先用文字版 Logo）。

## D. AI 已經完成、等你看一眼（可以跳過）
- [ ] D1：`docs/business-status-and-roadmap.md`：功能現況、市場工具調查、路線圖
- [ ] D2：對外網站改版前後對照與專業度評估，見 `docs/design-review/README.md`
