# 對外專業度評估與改版紀錄（2026-11-29）

## 改版前：客戶看到的東西夠專業嗎？——不夠
| 客戶接觸點 | 問題 | 嚴重度 |
|---|---|---|
| 網站首頁 `/` | 直接跳到**內部登入頁**，標題是「市場開拓工具」 | 🔴 致命 |
| 作品頁 `/portfolio` | 空白，只寫「案例準備中」，聯絡方式只有「透過社群媒體聯繫」，沒有連結 | 🔴 |
| 分頁標題、SEO | 對外顯示的是內部工具名稱，也沒有結構化資料 | 🟠 |
| AI 社群貼文 | 提示詞沒有品質規範，可能出現浮誇用語或捏造的數字；用的是舊模型 | 🟠 |
| 隱私權 | 個資法要求的告知頁不存在；**公開 API 不需驗證就能列出整份 CRM 名單** | 🔴 資安 |

截圖：`before-home-login.png`、`before-portfolio.png`

## 改版後
- **首頁改成對外的專業網站**，內部工具移到 `/dashboard`。
  - 頁面順序：開頭講清楚替誰解決什麼 → 痛點 → 三項服務 → 實際作品 → 合作流程 → 常見問題 → 行動呼籲。
  - 整頁只有一個行動：「預約 30 分鐘流程盤點」。
- **作品**：從你的 23 個 GitHub repo 挑出 5 個真實作品。只寫事實，不放沒有來源的數字。其中兩個有公開示範站可以點。
- **SEO**：每頁有自己的標題和描述，加上 OpenGraph，以及 ProfessionalService、FAQPage 兩種結構化資料。
- **信任訊號**：統一編號、可地端部署、固定範圍報價。
- **隱私頁 `/privacy`**：告知蒐集哪些資料、用途、保存期限，以及查詢和刪除的管道。
- **修補資安漏洞**：公開的個資查詢 API 不再回傳任何資料，只登記申請。
- **AI 貼文**：
  - 改用 `claude-opus-5-5`（low effort），可以用 `ANTHROPIC_MODEL` 覆寫。
  - 提示詞套用 B2B 文案規範：首句寫讀者處境、只放一個行動、要有一句承認限制的話、不捏造。
  - 自動檢查文案：浮誇用語、emoji、hashtag、沒有來源的百分比。

截圖：`after-home.png`、`after-home-mobile.png`、`after-portfolio.png`

### 刻意排除、不公開的內容（機密）
- data-nexus 整個 repo，以及 mrpps 中寫到群聯的部分：客戶內部專案。
- sealcompare 的專利交底書。
- vlm 的標案需求書和測試照片。
- pplrelation 的戶籍謄本樣本。
- landflow 提到的競品名稱。
- investment-research 的持股資料。

## 和市面上的專業等級比，還差什麼？
專業 B2B 顧問網站常見的五個元素，以及目前的狀態：

| 專業元素 | 現況 | 下一步 |
|---|---|---|
| 清楚的價值主張＋單一行動 | ✅ 已做 | 等你提供 Cal.com 連結（OWNER-TODO B7），把 mailto 換成線上預約 |
| 有數字的案例＋客戶證言 | ⚠️ 只有事實，沒有成效數字 | 需要你提供 1～2 個可公開的數字或證言（C1） |
| 品牌視覺：Logo、照片 | ⚠️ 目前是文字 Logo，配色取自 aixmoment logo 的藍 | 提供 Logo 檔或形象照（C2）；設計待 A1 品牌定位決定 |
| 內容行銷（文章、SEO） | ❌ 還沒有 | 把開發誌裡跟傳產相關的 3 篇（代書工作流、文件辨識、招商網站）改寫成給傳產讀者的版本 |
| 追蹤與轉換分析 | ❌ 還沒有 | 等 GA4、Clarity 申請好（B5、B6）就接上 |

### 可以幫上忙的工具與 skill
- **這個環境已經有的 skill**，AI 之後會直接用：
  - `design:design-critique`、`design:ux-copy`：檢視介面和文案。
  - `marketing:seo-audit`：SEO 健檢。
  - `marketing:brand-review`：品牌一致性。
  - `marketing:content-creation`：寫內容。
  - `anthropic-skills:aixmoment-social`：品牌身分和語氣規範，本次已採用。
- **外部工具**，需要時再用：
  - Relume：AI 產生網站架構和線框圖。
  - shadcn/ui 和 Tailwind UI blocks：現成的專業版型元件。
  - Framer 或 Webflow 模板：如果想要更強的視覺設計。
  - PageSpeed Insights：測網站速度。
  - Google Rich Results Test：驗證結構化資料。
