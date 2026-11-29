# 交接補充：目標、判斷、工作方式與脈絡（keen-goldberg，2026-11-29）

> 配合 `keen-goldberg-handoff.md` 一起讀。
> 標「**Adam 原話**」的是他在對話裡說過的話；標「**推測**」的是我的判斷，他沒有說過。不含任何祕密。

## 1. 長期目標

**Adam 原話**（這次對話的 /goal）：
> 「我目標是你來推動我做出來的軟體，而我只需要很少的注意力在你這個專案上面」
> 「目前商業模式的專案有哪些功能？以及市面上關於銷售、增加流量，以及輔助的工具網站、技能有哪些？」
> 「允許開 ultracode 與 advisor」

**之後的原話**：
- 「需要我處理的幫我都記得一下」
- 「對方看到的項目搆不夠專業……我希望是 pro 等級的。可能也會需要我申請帳號與金鑰是被允許的」
- 「你也可以看過我所有 GitHub 內的專案看看」
- 「用 biz.aixmoment.com」
- 「作品全部授權。目前 sealcompare 是真實有賣進政府機關，而團購相關的是目前我看到周遭網紅需要的」（原文寫成「往紅」，應是「網紅」的錯字）
- 「a4 ok」
- 「部署 OK，但要我申請金鑰的步驟都要跟我講（step by step）」
- 「你能幫我開 browser 操作嗎？」

**spec 裡已核准的成功指標**（`specs/market-development-tool/spec.md`，v1.3 由他審核通過）：
1. 上線 30 天內，每週產生至少 20 個合格的潛在客戶。
2. 社群互動率超過 3%，且每月至少 5 則私訊詢問。
3. 90 天內促成至少 3 個初步洽談。

**目標客群**（spec 開放問題，他已回答）：
- 客群：傳統產業中資訊能力較弱的企業。
- 管道：以社群媒體為主。
- 語言：繁體中文。
- 預算、時程：「無限制」。
- 沒有既有的 CRM。

**收入模式：推測**。bdinfo 的收入模式他沒有明說。從 spec 的需求摘要來看，是用顧問、開發、維運的接案收入，把技術能力變現：
- 他是「AI 全端開發、企業系統升級、一條龍開發維護與顧問服務」的提供者。
- 這個工具的用途是幫他找到願意付費的客戶。

**和其他產品的關係：推測**。
- aixmoment.com 目前鎖定「教學型創作者」，用分潤、合資、委託三種模式。
- biz.aixmoment.com 是同一家公司（詔雲科技）面向傳產的 B2B 入口。
- 團圓、圓心（yuanxin）、印鑑比對、landflow、vlm 這幾個是能拿給傳產客戶看的作品，也可能成為可以賣的產品。
- 「團購是周遭網紅需要的」：這是他看到的需求，表示團圓可能是下一個產品重點。

## 2. 判斷與理由（含放棄的選項）

| 決定 | 理由 | 放棄的選項 |
|---|---|---|
| 名單來源先接**商工登記 API** | 官方、免費、合法；可以依產業關鍵字找到營業中的公司，有資本額、地址、設立日期 | Apollo、Clay、ZoomInfo、Lusha：台灣傳產的資料覆蓋率低、價格貴。104、1111 爬蟲：違反服務條款，也有個資風險 |
| **不存負責人姓名** | 屬於個資，而且找客戶用不到，依資料最小化原則處理 | — |
| 數位成熟度用「中小企業＋2005 年前設立 → low」推估 | 登記資料裡沒有任何數位化程度的訊號，這只是第一版的粗略推估。**推測**：之後應改用網站有無、職缺等訊號 | — |
| 招標、新聞資料源**預設關閉**（`LEAD_SAMPLE_DATA`） | 原本是寫死的假公司，會汙染正式 CRM | 直接刪掉：保留下來給示範用 |
| **LINE 優先**於 FB 和 IG 串接 | 台灣 B2B 主要在 LINE 上溝通；輕用量方案免費，回覆不計費；不用等 Meta 好幾週的審核 | Email 陌生開發：傳產很少回信。LinkedIn：傳產老闆很少用 |
| 對外網站：**一頁只有一個行動**（「預約 30 分鐘流程盤點」） | 專業 B2B 顧問網站的慣例；也符合他的品牌 skill（aixmoment-social）的語氣規範 | 放多種聯絡方式：會分散注意力 |
| 作品**只寫事實，不放數字** | 沒有可公開的成效數字；捏造違反規範。寧可只寫「現況」 | 用 `{{待補}}` 留空：公開頁面上看起來不專業，所以直接省略 |
| 拿掉「正在和第一家廠商洽談」 | 這出自 yuanxin 的文件，屬於商業機密，而 bdinfo 是 public repo | — |
| 主色用 aixmoment logo 的藍（#00488D、#008CD6） | B2B 給人可信、工業感；主站用的棗紅色是「茶茶的繪本書房」主題留下來的，和 logo 不一致 | 沿用主站的棗紅 |
| 部署選 **Render 新加坡** | 他的團圓示範站已經在用，Blueprint 管理方式和 Cloudflare DNS 做法都相同 | Fly.io：2026 年的比較文章指出事故最多。Railway：2026 年 5 月有大型中斷。GCP Cloud Run 台灣：要另接 Scheduler，Cloud SQL 也較貴。自己租 VPS：維運負擔和「少量注意力」的目標相反。**Zeabur：兩次被入侵，12/31 停止營運** |
| 用付費 starter 方案 | 排程跑在同一個程式裡，免費方案會休眠，排程就不會執行 | 改用 Render Cron Job 打 ingest API：可行，之後想省錢可以改 |
| AI 貼文用 `claude-opus-5-5`、effort low | claude-api skill 規定預設用這個模型、不自行降級；短文案用 low 控制成本。可以用 `ANTHROPIC_MODEL` 覆寫 | 自行改用 Sonnet 或 Haiku：skill 規定要由使用者決定 |
| 隱私查詢 API 改成只登記申請 | 原本不需驗證就能列出整份 CRM；聯絡資訊加密後無法依 email 查詢，所以改成人工處理（A4 他同意了） | 寄 email 驗證碼：需要郵件服務，先不做 |
| 沒用 ultracode（多代理工作流） | 一個研究 agent 加一個 repo 盤點 agent 就夠了 | — |

**如果重來，我會改的地方**：
- 第一次推送前就實際啟動伺服器。edge runtime 的 import bug 通過了單元測試，結果整站回 500，截圖時才抓到。
- 改模型前先讀 claude-api skill。我是改到一半才讀的。
- 盤點 repo 時就馬上註冊各 repo（register_repo_root）。我沒有註冊，後來它們的 CLAUDE.md 是自動載入的。

## 3. Adam 的工作方式（我的觀察）
- **語言**：繁體中文。指令很短，常用編號一次回答多題（「1. … 2. … 3. … 4. a4 ok」）。
- **決策很快**：A1～A4、「部署 OK」都在一句話內決定。對有理由的建議會直接採納。
- **要 step by step**：凡是需要他本人申請帳號、金鑰的事，都要逐步寫清楚，哪個網站、按哪個按鈕。
- **要 pro 等級**：他主動問「對方看到的夠不夠專業」，在意對外形象。
- **給的權限很大**：「看過我所有 GitHub 專案」「允許 ultracode、advisor」。
- **想少花注意力**：會問 AI 能不能直接幫他點瀏覽器。所以要把需要他做的事減到最少、集中列出，就是 `docs/OWNER-TODO.md`。
- **推測**：從 yuanxin 和 text2data 的 CLAUDE.md 看，他常用**手機**看進度，偏好圖多字少。
- 這次對話裡沒有觀察到他不滿或被惹惱的情況。

**敏感點（一定要守）**：
- **任職公司的機密**：他在一家上市公司任職（對外只能寫「上市半導體公司大數據部門主管」，**任何文件都不寫公司名稱**，這個 repo 是 public）。data-nexus 和 mrpps 涉及該公司內部事務，**絕不能**公開或引用。yuanxin 的規則也寫明：不參照任職公司的資料，不讀他的 Drive、Gmail、claude.ai artifacts。
- **稱呼與身分**：
  - 對外只用「Adam」（不加姓氏）、`adam@aixmoment.com`、詔雲科技／aixmoment、統編 60637873。
  - 不寫任職公司的名稱。
  - 不用他的其他 email。
- **禁用詞**：賦能、打造、解鎖、顛覆、助力、引爆、神器、躺賺、乾貨、破圈、私域、閉環、賽道、限時……（完整清單在 aixmoment-social skill）。
- **不捏造**：沒有的數字和客戶一律不寫。
- **祕密不進對話**：只填在 Render 畫面上，或用安全表單。

## 4. 只存在對話裡的細節

**市場調查**（摘要已寫進 `docs/business-status-and-roadmap.md`，這裡補細節）：
- LINE 官方帳號 2026/11/1 新價格（第三方整理，未稅，以官方公告為準）：
  - 輕用量 0 元，200 則
  - 中用量 1,000 元，3,000 則，不能加購
  - 高用量 1,400 元，6,000 則；加購每則 0.2 元，第 50,001 則起 0.15 元
- Meta Graph API：IG 每個帳號 24 小時上限 50 則；2026/9 新增 `is_ai_generated` 參數，可以標示 AI 生成內容。
- Threads API 支援文字、圖片、影片、輪播。
- 政府採購決標資料：data.gov.tw 資料集 165146（每日更新的 JSON）；g0v 有非官方 API `pcc-api.openfun.app`，穩定性不保證。
- 補助：115 年的中企署 AI 輔導、智慧化效能計畫、30 人以下數位轉型培力補助，**大多已經截止**；梯次集中在上半年。雲市集 115 年的梯次查不到。**推測**：116 年初是推「補助」話題的時機。
- 個資法 2025/11/11 修法公布，主管機關改為個人資料保護委員會，**施行日期待公告**。
- 本土 CRM 競品：Vital CRM、DanLee CRM，都強調 LINE 整合；台灣中小企業選 CRM 時，LINE 整合幾乎是第一道門檻。
- GEO 工具（Profound 等）太貴。實務做法是作品頁加 schema、FAQ、案例頁，這部分已經做了。

**商工登記 API 的實作細節**：
- 關鍵字查詢端點：`6BBA2268-1367-4B42-9CCA-BC17499EBE8C`，filter 寫法是 `Company_Name like X and Company_Status eq 01`。
- 回傳裡已經有資本額、地址、設立日期，不需要再打第二支 API。
- 有限公司的 `Paid_In_Capital_Amount` 常是 0，要退而用 `Capital_Stock_Amount`。
- 日期是民國格式 7 碼。
- 環境的網路白名單是我加了 `data.gcis.nat.gov.tw` 才連得到。
- Node 的 fetch 在這個容器裡不會走 proxy，要加 `NODE_USE_ENV_PROXY=1` 和 `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt` 才能實測。正式主機不受影響。

**他的 repo 盤點**（23 個；每個能不能公開，見 handoff 和下表）：
- 已公開上線的示範：
  - parking.aixmoment.com（品牌「地利停車」是虛構的）
  - estate.aixmoment.com
  - tuan.aixmoment.com（/erp 是圓心，資料虛構）
  - emo.aixmoment.com（要邀請碼）
  - aixmoment.com/hule
- aixmoment.github.io：
  - 開發誌有 14 篇。和傳產相關、可以改寫的有三篇：代書工作流、文件辨識、招商網站。
  - `src/posts/` 裡有 3 篇親子閱讀文章，和品牌無關。**建議他下架**，還沒問他。
- sealcompare 也有 `docs/DEMO_DEPLOYMENT_GUIDE.md`，規劃了 demo.aixmoment.com，有沒有上線沒有確認。

**準備問他、還沒問的事**：
1. 成效數字或客戶證言能不能公開，特別是印鑑比對在政府機關的使用情況，例如可以說「幾個單位」嗎？（C1）
2. Logo 檔和形象照。（C2）
3. LINE 要另外開一個「詔雲科技」官方帳號，還是沿用團圓那邊的？**我的建議是分開。**
4. AI 每月的預算上限。
5. 要不要在 aixmoment.com 主站加一個連到 biz 的連結，並下架那 3 篇親子文章。
6. 團圓要不要也在 biz 網站上當成一項「產品」來推，而不只是一個案例。

## 5. 風險與陷阱
- **edge runtime**：`instrumentation.ts` 不能直接 import 只能在 Node 跑的模組（crypto、prisma），要透過 `instrumentation-node.ts` 間接載入。
- **容器重啟**：本機的 PostgreSQL 會停掉，要 `service postgresql start`，密碼要重設成 `pg`。`.env` 只在本機，不進 git。
- **auto mode 分類器**：曾經擋下一次直接 curl 政府 API 的指令（理由是 Unauthorized Access）。使用者改了環境設定後就放行了。
- **bdinfo 是 public repo**：任何機密、商業洽談內容、內部 repo 的細節都不能寫進來，包括 docs。
- **yuanxin 的規則**：
  - 不讀 Drive、Gmail、artifacts；不參照任職公司的資料；示範資料一律虛構。
  - 一次只做一個目標，要經過獨立複驗、0 必修才合併。
  - 改畫面要截 390px 和 1280px 的圖。
- **含機密的 repo**：
  - data-nexus：整個 repo。
  - mrpps：涉及任職公司的部分。
  - sealcompare：`patent_submission/`。
  - vlm：`doc/request/`、`testfile/line/`。
  - pplrelation：`data/`。
  - investment-research：持股資料。
  - landflow：README 提到的競品名稱（不要轉述）。
- **Dockerfile**：預期 standalone 輸出，但 `next.config.mjs` 沒有設定 `output: "standalone"`。
- **render.yaml 未核對**：方案名稱 starter、basic-256mb 沒有對官方文件核對過，第一次同步時要在畫面上確認。
- **大量 MCP connector 無法使用**：ahrefs、canva、hubspot、apollo 等需要授權，或被 proxy 擋下。
- **沒有瀏覽器可用**：這個工作階段沒有 Claude in Chrome，也沒有連上他的電腦。

## 6. 建議的下一步（依順序）
1. **完成上線（第 1～3 段），接著跑第一次真實名單匯入。**沒上線就沒有流量、名單，也無法衡量。
2. **接上 Cal.com、GA4、Clarity、Search Console（第 5～8 段）。**成本幾乎是零，而且從第一天就能量測成功指標 #2、#3。不量測就無法判斷內容和網站有沒有效。
3. **馬上送 Meta 企業驗證和 App Review（第 10 段）。**審核要好幾週，是整條路上最長的前置時間；越早送，FB、IG、Threads 自動發文越早能用。
4. **做 LINE 串接（P1）。**台灣 B2B 的主要溝通管道，也滿足 spec 的「退訂機制」與「簡單的回覆、預約管道」。
5. **做內容：把開發誌三篇改寫給傳產讀者，再請主站加一個連到 biz 的連結。**SEO 和信任感都靠真實內容累積，主站既有的流量也能導過來。
