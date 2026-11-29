# 🙋 Adam 待辦清單（AI 會持續維護）

> AI 主導推進，這份清單只放**只有你能做**的事。完成後打勾，或直接在對話中說「X 做好了」，AI 就會接手後續。
> **所有金鑰都不要貼在對話裡**。AI 會跳出安全表單向你索取，或者你直接填到部署主機的環境變數。

最後更新：2026-11-29

## A. 決策（各花你 1 分鐘）
- [ ] **A1 品牌定位**：這個對傳產的接案網站，要掛在「詔雲科技／aixmoment」底下嗎？
  - 目前 aixmoment.com 的定位是「教學型創作者」，傳產是另一群客戶。
  - AI 的建議是同一家公司、不同網址，例如 `aixmoment.com/industry`，或子網域 `biz.aixmoment.com`。
  - **你還沒回覆前，AI 會先用「詔雲科技」的公司名義、Adam 的稱呼來做。**
- [ ] **A2 部署位置**：沒有指定的話，AI 會用 Docker Compose 部署到 VPS（Zeabur、Railway 也可以）。
- [ ] **A3 作品授權**：AI 已從你的 GitHub 挑出 5 個案例放上網站，內容只寫事實，機密項目都已排除。
  - 案例：代書案件管理（landflow）、文件 AI 辨識（vlm）、印鑑比對（sealcompare）、圓心 ERP 示範站、房市儀表板（estate）。
  - 請確認可以公開；不行的請告訴 AI 要拿掉哪個。內容在 `src/content/site.ts`。
- [ ] **A4 隱私申請處理**：有人透過 `/privacy` 或 API 申請查詢、刪除個資時，你會收到 email 或在稽核紀錄裡看到。依個資法，需要在 15 天內用 email 確認身分後回覆。

## B. 申請帳號與金鑰（依優先順序）
| # | 項目 | 去哪裡申請 | 用途 | 狀態 |
|---|---|---|---|---|
| B1 | Anthropic API Key | console.anthropic.com → API Keys | AI 產生貼文、週報 | ☐ |
| B2 | LINE 官方帳號＋Messaging API Channel | LINE Official Account Manager → 開啟 Messaging API；LINE Developers Console 取得 Channel secret 和 access token | 客戶從 LINE 詢問、CRM 跟進 | ☐ |
| B3 | Meta 開發者 App（FB 粉專＋IG 專業帳號＋Threads） | developers.facebook.com → 建立 App → 加入 Pages、Instagram、Threads 產品 | 自動發文、互動數據 | ☐ |
| B3-1 | Meta App Review（**審核期長，請提早送**） | 同上 → App Review | 讓發文權限可以正式上線 | ☐ |
| B4 | 網域 DNS | 你的網域商 | 新網站上線、Search Console 驗證 | ☐ |
| B5 | Google Search Console＋GA4 | search.google.com/search-console、analytics.google.com | SEO 與流量 | ☐ |
| B6 | Microsoft Clarity | clarity.microsoft.com（免費） | 熱點圖、操作錄影 | ☐ |
| B7 | 預約工具：Cal.com（免費），或沿用 aixmoment.com/contact | cal.com | 「約 30 分鐘視訊」按鈕 | ☐ |

## C. 內容素材（只有你有）
- [ ] C1：2～3 個可公開的真實案例數字，或客戶證言。AI 草稿中標 `{{待補}}` 的地方就是要你補的。
- [ ] C2：一張專業形象照或公司 Logo（沒有的話，AI 先用文字版 Logo）。

## D. AI 已經完成、等你看一眼（可以跳過）
- [ ] D1：`docs/business-status-and-roadmap.md`：功能現況、市場工具調查、路線圖
- [ ] D2：對外網站改版前後對照與專業度評估，見 `docs/design-review/README.md`
