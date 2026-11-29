# 🙋 Adam 待辦清單（AI 會持續維護）

> AI 主導推進，這份清單只放**只有你能做**的事。完成後打勾，或直接在對話中說「X 做好了」，AI 就會接手後續。
> **所有金鑰都不要貼在對話裡**。AI 會跳出安全表單向你索取，或者你直接填到部署主機的環境變數。

最後更新：2026-11-29（第 4 輪）

## A. 決策
- [x] **A1 品牌定位**：用 `biz.aixmoment.com`（2026-11-29 決定）
- [x] **A2 部署位置**：Render 新加坡（2026-11-29 回覆「部署 OK」）
- [x] **A3 作品授權**：全部授權（2026-11-29）。
  - 印鑑比對標明「已導入政府機關」，不寫機關名稱。
  - 新增團購通路案例。
- [x] **A4 隱私申請處理**：同意。收到申請後，15 天內用 email 確認身分再回覆（2026-11-29）

## ⚠️ 資安提醒
- [ ] **合併 [adamou0408/bdinfo#3](https://github.com/adamou0408/bdinfo/pull/3)**：main 上的 `docs/design-review/README.md` 誤寫了你任職公司的名稱，而這個 repo 是 public。#3 已經修正，合併時被權限檢查擋下，要你按合併。
- [ ] **決定是否清除 git 歷史**：公司名稱仍然留在歷史紀錄（commit `00446c5b` 及之前）。有兩個選項：
  1. 把 repo 改成 private：最簡單，立刻生效。
  2. 讓 AI 改寫歷史並 force-push：有破壞性，需要你明確同意。
- [ ] 如果曾在 Zeabur 存放任何 API 金鑰或密碼，請全部**撤銷**後重新產生。Zeabur 2026 年 8 月、10 月外洩了環境變數；只建新金鑰不會讓舊的失效。

## B. 帳號與金鑰：依序做，每段都有 step by step → **`docs/keys-guide.md`**
🔒 = 祕密，只填在 Render 畫面上，不貼到對話裡；🌐 = 公開 ID，可以直接貼給 AI。

| 段 | 項目 | 什麼時候 | 狀態 |
|---|---|---|---|
| 1 | Render 部署（🔒 後台密碼） | **現在** | ☐ |
| 2 | Cloudflare DNS：biz → bizinfo.onrender.com | **現在** | ☐ |
| 3 | 第一次登入、刪初始密碼、備份 ENCRYPTION_KEY | **現在** | ☐ |
| 4 | Anthropic API Key 🔒（記得設每月花費上限） | 這週 | ☐ |
| 5 | Cal.com 預約連結 🌐 | 這週 | ☐ |
| 6 | GA4 評估 ID 🌐 | 這週 | ☐ |
| 7 | Search Console（DNS TXT＋提交 sitemap） | 這週 | ☐ |
| 8 | Clarity 專案 ID 🌐 | 這週 | ☐ |
| 9 | LINE 官方帳號＋Messaging API 🔒 | AI 開始做 LINE 串接時會通知 | ☐ |
| 10 | Meta 粉專／IG／Threads＋企業驗證＋App Review | 網站上線後就開始（審核要幾週） | ☐ |

## C. 內容素材（只有你有）
- [ ] C1：2～3 個可公開的真實案例數字，或客戶證言。AI 草稿中標 `{{待補}}` 的地方就是要你補的。
- [ ] C2：一張專業形象照或公司 Logo（沒有的話，AI 先用文字版 Logo）。

## D. AI 已經完成、等你看一眼（可以跳過）
- [ ] D1：`docs/business-status-and-roadmap.md`：功能現況、市場工具調查、路線圖
- [ ] D2：對外網站改版前後對照與專業度評估，見 `docs/design-review/README.md`
