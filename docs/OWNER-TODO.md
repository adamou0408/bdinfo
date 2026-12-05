# 🙋 Adam 待辦清單（AI 會持續維護）

> **2026-12-01 起用待辦頁追蹤**：https://claude.ai/artifact/NwAVZNTMxr4C5ZZidK7tAC （原始檔 docs/flywheel/todo.html）。按「做完了／卡住了」送出，AI 會收到通知接手。這份檔案保留完整背景與步驟；兩邊由 AI 同步。

> **先看全地圖**：分四批的待辦、各產品線現況、待討論的取捨 → https://claude.ai/artifact/AeD4b49TbvqsF4oD1YBK18 （原始檔 docs/flywheel/map.html，AI 每日更新）。Adam 2026-11-29：待辦先累積，到時一次處理。
> **要你拍板的事** → 決策單 https://claude.ai/artifact/FpQxbPbSeGoLLoMKtQKQZE ，點選即存，AI 照選擇執行。小事 AI 自己決定。

> AI 主導推進，這份清單只放**只有你能做**的事。完成後打勾，或直接在對話中說「X 做好了」，AI 就會接手後續。
> **所有金鑰都不要貼在對話裡**。AI 會跳出安全表單向你索取，或者你直接填到部署主機的環境變數。

最後更新：2026-12-02（T1、團圓 DB 完成；Render connector 已接上）

## A. 決策
- [x] **A1 品牌定位**：用 `biz.aixmoment.com`（2026-11-29 決定）
- [x] **A2 部署位置**：Render 新加坡（2026-11-29 回覆「部署 OK」）
- [x] **A3 作品授權**：全部授權（2026-11-29）。
  - 印鑑比對標明「已導入政府機關」，不寫機關名稱。
  - 新增團購通路案例。
- [x] **A4 隱私申請處理**：同意。收到申請後，15 天內用 email 確認身分再回覆（2026-11-29）

- [x] **A5 公開 repo 裡的任職公司名稱**（2026-11-29 決定）：bdinfo 和 mrpps **兩個都改成私有**。你要做的只有這一步（AI 沒有權限改 repo 設定）：
  1. 開 https://github.com/adamou0408/bdinfo/settings → 拉到最下面 **Danger Zone** → **Change visibility** → **Make private** → 依畫面輸入 repo 名稱確認。
  2. 同樣步驟做 https://github.com/adamou0408/mrpps/settings 。
  3. 之後在 Render 連 GitHub 時，記得授權 Render 讀取 bdinfo（私有 repo 要勾選才看得到）。
  - [ ] 做好了請告訴 AI。
- [x] **A6 LINE 官方帳號**（2026-11-29：沿用團圓）：另外開一個「詔雲科技」帳號，還是沿用團圓那邊的？AI 建議**分開**。
- [ ] **A7 AI 每月預算上限**（暫緩，2026-12-02）：指 biz 後端的 ANTHROPIC_API_KEY，目前未設、API 花費 0。等要開 biz 後台 AI 功能時再問，屆時在 Anthropic Console 設每月上限。
- [x] **A8 aixmoment.com 主站**（2026-11-29：Adam 把官網納入 AI 可修改、可自行合併的範圍；AI 正在加導流到 biz 的連結）。仍待決定：`src/posts/` 裡 3 篇親子閱讀文章要不要下架（刪文前 AI 會用選擇題問）。
- [ ] **A9 團圓的定位**：要在 biz 網站上當成一項「產品」來推，還是只當案例？

- [ ] **A10 一個私有 repo 的服務金鑰進了版控**：AI 已開 PR 把檔案移出版控（aixmoment/hule#2）。合併被安全檢查擋下，因為合併後你本機 pull 時那個 .env 會被刪：請先備份本機 .env，再自己在 GitHub 按合併（或回 AI「hule 可以合併」）。你只要撤銷舊金鑰、重新產生。請到該服務網站撤銷、重新產生（細節 AI 已在對話中說明，這裡不寫出來）。完成後告訴 AI，AI 會把檔案移出版控。
- [x] **A11 有沒有付費客戶？**（2026-11-29 回覆）印鑑比對有一筆政府機關收入，是透過認識的地政士轉介，收入和朋友分；這位朋友**同時是合夥人和轉介人**。其他作品沒有。金額不對外公開。
- [x] **A13 「專利申請中」**：可以寫（2026-11-29）。已加到 biz 網站的印鑑比對案例。

- [x] **A14 flywheel repo 目前是公開的**（2026-12-02 發現；同日 Adam：維持公開，是預設私有的例外）：`adamou0408/flywheel` 不用登入就能複製，但新專案規則是預設私有。內容是開發流程工具包，沒看到金鑰或客戶資料。要公開就回 AI「flywheel 維持公開」；要改私有：開 https://github.com/adamou0408/flywheel/settings → 最下面 **Danger Zone** → **Change visibility** → **Make private** → 輸入 repo 名稱確認（約 1 分鐘）。

- [ ] **A12 哪些作品可以對外推？** 請看 `docs/portfolio-overview.md` 的表，刪掉你不想公開的。另外 signoff-platform、text2data 要先由你確認可以對外推廣。

## 方向（2026-11-29 Adam 決定）
- **AI 可以直接以 Adam 名義對外聯絡**，只在報價、簽約前問 Adam；每封信末註明「本信由 AI 協助撰寫」。規則見 CLAUDE.md。
- 驗收過的改動由 AI 自己合併到 main 並上線，不再每次詢問。
- **多條產品線並進**，不只推地政線。AI 依 `docs/portfolio-overview.md` 安排順序，但地政／代書線因為有實際收入，仍排在最前面。
- 需要 Adam 決定的事，AI 一律用選項提問，一次最多 4 題並附建議；小事 AI 自己照預設做。

## 印鑑比對交付事務所前（AI 已備好文件與腳本，見 sealcompare repo `docs/firm/`、PR aixmoment/sealcompare#1）
- [ ] **F1（10 分鐘）建事務所授權金鑰庫並備份**：在 sealcompare 資料夾執行 `pip install cryptography pydantic`，再執行 `python scripts/firm/firm_license.py init-keys --keystore ~/sealcompare-keys/firm-license-keys.json`；整個 `sealcompare-keys` 資料夾複製到加密隨身碟，不要放雲端、不要 commit。
- [ ] **F2（60 分鐘，第一家事務所之前；決策單：交付包等這步通過才合併 aixmoment/sealcompare#1）**：在你自己一台 Windows 電腦照 `docs/firm/INSTALL.md` 裝一次（AI 沒辦法在雲端測 Windows 腳本），有錯把訊息貼給 AI。
- [ ] **F3（5 分鐘）**：填 `docs/firm/SUPPORT.md` 回應時間、`docs/firm/QUOTE.md` 年度授權金額。
- [ ] **F4**：`docs/firm/TERMS.md`、`DPA.md` 給律師看（第一家簽約前）。
- [x] **F5**（2026-11-29 決策單）：機關版授權金鑰**先不動**。

## 地政士名單（2026-11-29 決定）
- [x] 範圍：先放**六都**。
- [x] 接觸方式：**由合夥人主導銷售**，透過合夥人或公會介紹；AI 只提供資訊（候選名單、介紹用的一頁說明），不主動聯絡任何事務所。

- 給合夥人的資料包已完成：`docs/outreach/land/`（四產品一頁說明、挑選第一批的準則、個資告知範本）。六都共 7,102 間事務所。AI 已照預設填：價格寫「依規模報價」、個資保存最長 2 年、聯絡信箱 adam@aixmoment.com。
- [ ] **L1（約 5 分鐘）把資料包交給合夥人**：示範影片與旁白稿 AI 已在對話中給你（2026-11-29），一起轉給他。：把 `docs/outreach/land/product-onepager.md` 和個資告知轉給他。名單 CSV 含事務所地址，**要用時告訴 AI「給我六都名單」**，AI 產生後告訴你怎麼私下傳給他（不要貼在群組）。
- 大量郵寄前再請律師看個資告知；第一批 20～30 間透過人脈接觸時不用。
- [ ] **L2（約 3 分鐘）把「線上申辦前文件核對」審閱稿轉給合夥人**：檔案 `docs/outreach/land/online-precheck-draft.md`（GitHub 上打開 → 右上角 Raw → 全選複製，貼到 LINE 私訊或 email）。示範頁 https://biz.aixmoment.com/demo/land-precheck 合併部署後可一起附上（虛構資料）。他的回饋直接貼給 AI 即可。

## emo 與漫畫書（2026-11-29 決定）
- [x] emo：先和主管課講師合作，講師每班付工具費（試點價 NT$5,000–8,000）。
- [x] 漫畫書：馬上投 3 家出版社；同時申請國藝會補助（2027-01-01～02-01 收件）。
- [ ] **E1（約 5 分鐘）**：想 1～3 位認識的企業講師或人資朋友，**直接在對話裡告訴 AI 名字和關係**即可（不會寫進 repo）。AI 會幫你準備給他們的說明和訊息草稿。
- emo 合作包已完成：`docs/outreach/emo/`（給講師的一頁說明、3 小時課程範例、LINE 訊息草稿）。AI 已照預設填好：價格未稅另加 5%、第一班 NT$5,000 換一次 30 分鐘課後訪談、聯絡信箱 adam@aixmoment.com。不同意再告訴 AI。
- （等講師答應後才需要）匯款帳號：只寫在寄出的報價單上，不進 repo。
- [ ] **E2（約 25 分鐘）投稿 3 家**：信已準備好，照 `docs/outreach/book/README.md` 做：補「AI 使用說明」「作者簡介兩句」兩處，然後自己寄三采、碁峰，填采實表單。寄完回 AI「三家寄了」。
- [ ] **E3（12 月，約 10 分鐘）國藝會電話**：打 (02) 2754-1122 問文學類創作承辦三個問題（題目在 `docs/outreach/book/ncaf-draft.md` 第 7 節），把答案告訴 AI。
- [ ] **E4（2027-01 上旬，約 30 分鐘）國藝會送件**：到 https://granter.ncafroc.org.tw/ 註冊、貼上計畫書、上傳身分證影本，截止 2027-02-01 23:59。

## 團圓上線第一步（2026-11-29 團圓工作階段備好，約 20–30 分，手機可）
- [ ] 照 yuanxin repo `docs/handoff/p1-production-infra.md` 做：先看 Render 左上 workspace 是否同時有 tuanyuan 與 bizinfo-db（有 → A 共用資料庫；沒有 → B 新開 tuanyuan-db，每月 6 美元）。做完確認 https://tuan.aixmoment.com/api/health 顯示 `"database":"postgres"`，回 AI「走 A／B 做完」。密碼只放密碼管理器與 Render，不要貼到對話。
- [ ] 手機開示範站開團頁按「分享到 LINE」，回報：有沒有開 LINE、預覽有沒有圖。

## 地政機關（2026-11-29 決策：下一筆收入主攻其他地政機關）
- [x] 決策單「機關版印鑑比對怎麼報價？」：沿用上一筆，150,000 元含稅（系統＋一年授權），已填進報價單（aixmoment/sealcompare#6）。
- [x] 安裝訓練含在 15 萬內（2026-11-29）。
- [ ] 續約價（第二年起每年）：之後再定，第一家機關續約前 AI 會提醒。
- [ ] 補：上一筆的交付日與授權到期日、付款與驗收方式、教育訓練時數。**這些由合夥人處理（Adam 2026-12-06）**：Adam 用 LINE 問合夥人（草稿在待辦頁 L4），答案貼回 L4；報價有效期已定 30 天。
- [ ] **L3（現在可做，3 分）**：把 aixmoment/sealcompare `docs/agency/` 轉給合夥人（先問已成交機關的 partner-questions）。

## 簽核平台 sgn（2026-11-30 由 sgn 主工作階段同步；細節與步驟問 sgn 主工作階段或看 signoff-platform `docs/STATUS.md`）
- [ ] **S1 打版本標籤 v0.1.11**（v0.1.9、v0.1.10 也待確認有沒有打）。
- [ ] **S2 用 v0.1.11 在開發機實測 Docker 版**，並在私人設定 repo 提交主機標記 `config/environment`（測試或正式）；測試項目見 signoff-platform `feature-15-docker.md` §4 第 20–27 項。
- [ ] **S3 提供正式環境 AD 唯讀帳號**（帳密只放私人設定或環境變數，不貼對話）。

## ⚠️ 資安提醒
- [ ] （不急）Cloudflare Pages 的 aixmoment.com 與 parking 專案：`RESEND_API_KEY` 已不再使用，可到 Settings → Variables and Secrets 刪除（RESEND_API_KEY（官網、parking））。
- 合併 [adamou0408/bdinfo#3](https://github.com/adamou0408/bdinfo/pull/3) 和清除 git 歷史：已由 A5「改成私有」取代。repo 改私有後，#3 不急，AI 會在下次整理分支時一併處理。
- [ ] 如果曾在 Zeabur 存放任何 API 金鑰或密碼，請全部**撤銷**後重新產生。Zeabur 2026 年 8 月、10 月外洩了環境變數；只建新金鑰不會讓舊的失效。

## 🔑 Google 與 LINE 登入（2026-11-29 決定：兩個都先申請好）
> 2026-11-29 改成「公司帳號日」一次做：順序與修改處看 `docs/flywheel/account-day.md`（值改填 Render 共用設定 aixmoment-shared）。
bdinfo 後台先改用 Google／LINE 登入（只允許你的帳號），之後團圓、emo 也用同一組。密鑰**只貼在 Render 畫面**，不要貼在對話裡。瀏覽器連上你的電腦後，AI 可以帶你點。

- [ ] **G1 Google 登入（約 10 分鐘）**
  1. 開 https://console.cloud.google.com/ ，用 adam@aixmoment.com 登入 → 上方選專案 → **新增專案**，名稱 `aixmoment-login` → 建立。
  2. 左側 **API 和服務 → OAuth 同意畫面** → 使用者類型選 **外部** → 應用程式名稱 `詔雲科技`、支援 email 選 adam@aixmoment.com → 一路「儲存並繼續」→ 最後按 **發布應用程式**。
  3. 左側 **憑證 → 建立憑證 → OAuth 用戶端 ID** → 類型 **網頁應用程式** → 名稱 `biz` → 「已授權的重新導向 URI」新增 `https://biz.aixmoment.com/api/auth/callback/google` → 建立。
  4. 畫面跳出「用戶端 ID」和「用戶端密鑰」。到 https://dashboard.render.com → `bizinfo` → **Environment** → 新增 `GOOGLE_CLIENT_ID`（貼用戶端 ID）、`GOOGLE_CLIENT_SECRET`（貼密鑰）→ **Save Changes**。
  5. 回 AI「Google 好了」。
- [ ] **G2 LINE 登入（約 10 分鐘）**
  1. 開 https://developers.line.biz/console/ ，用你的 LINE 帳號登入 → **Create a new provider**，名稱 `詔雲科技`。
  2. 在這個 provider 下 **Create a new channel → LINE Login** → 地區 Taiwan、名稱 `詔雲科技`、說明「詔雲科技網站登入」、App types 勾 **Web app**、email 填 adam@aixmoment.com → 建立。
  3. **LINE Login** 分頁 → Callback URL 填 `https://biz.aixmoment.com/api/auth/callback/line` → 存檔。
  4. **Basic settings** 分頁 → **OpenID Connect → Email address permission → Apply**（勾同意、上傳一張網站隱私頁截圖：用 `docs/design-review/oauth/privacy-login-section-390.png`，或部署後手機開 https://biz.aixmoment.com/privacy#login 截圖；說明見 `docs/handoff/oauth.md`）。
  5. 同一頁複製 **Channel ID** 和 **Channel secret**，到 Render `bizinfo` → Environment 新增 `LINE_LOGIN_CHANNEL_ID`、`LINE_LOGIN_CHANNEL_SECRET` → Save Changes。
  6. 頁面上方把 channel 狀態從 **Developing** 切成 **Published**。回 AI「LINE 好了」。

## 市場管道（2026-11-29 決定）
- [x] 先開始：**工業區廠商協進會＋產業競爭力輔導團**（AI 直接聯絡）、**經營社群／社交平台**。
- [x] 智慧轉型專區：資本額未達 100 萬，**不申請**。
- [x] 網站詢問：加表單直接進名單，**由 AI 先回覆**、約時間，報價前問 Adam。
- [x] **T1 把詢問接口的 token 交給 AI**（2026-12-02 Adam 已存進雲端環境憑證，主機 biz.aixmoment.com、Authorization: Bearer；主2 12-02 確認 /api/inquiries 與 /api/traffic/weekly 回 200）。原步驟：AI 會在對話裡跳出「憑證表單」（主機 `biz.aixmoment.com`）。到 https://dashboard.render.com → 點 `bizinfo` → 左邊 **Environment** → 找 `INTAKE_API_TOKEN` → 按眼睛圖示顯示 → 複製 → 貼進 AI 的憑證表單 → 儲存。**不要貼在聊天裡。** 如果 Environment 裡沒有這一項，按左邊 **Blueprint** → **Manual Sync**，等 1 分鐘再看。細節見 `docs/handoff/inquiry.md`。
- [x] **DB 團圓接上正式資料庫**（2026-12-02，走 A：借用 `bizinfo-db`，建立 `tuan` 帳號與 database；`https://tuan.aixmoment.com/api/health` 顯示 `"database":"postgres"`，版本 0ede7ea）。密碼只在 Adam 的密碼管理器。
- [x] 合夥人：**不開後台帳號**，用試算表；AI 定期產名單給 Adam 轉交。

## ✉️ 寄件地址改成 adam@aixmoment.com（約 5 分鐘，做完 AI 就開始代寄協進會的信）
目前 Gmail 是 adam_ou@aixmoment.com，對外會看到姓氏。照下面設定後，AI 寄出的信寄件人會是 adam@aixmoment.com。
- [x] **M1 加別名**：Adam 記得已經有（2026-11-29）。原步驟：開 https://admin.google.com → 左側 **目錄 → 使用者** → 點你自己（adam_ou）→ **使用者資訊 → 其他電子郵件地址（別名）** → 新增 `adam` → 儲存。（如果 adam@ 已經是別名或群組，跳過這步。）
- [x] **M2 設成預設寄件人（2026-12-02 完成）**：AI 2026-11-29 寄測試信，寄件人仍是 adam_ou@，所以預設寄件人還沒設。開 https://mail.google.com/mail/u/0/#settings/accounts → **以這個地址寄送郵件** → 新增另一個電子郵件地址 → 名稱填 `Adam`、地址填 `adam@aixmoment.com`、勾「視為別名」→ 下一步（同網域通常不用驗證）→ 回到這一頁，在 adam@aixmoment.com 那列按 **設為預設值**。
- 做完回 AI「別名好了」。AI 會先寄一封測試信給自己確認寄件人，再寄 3 封協進會的信。

## 💸 Google Workspace 減授權（2026-12-02 決定）
三個帳號 `kelvin_kang`、`bryant_chu`、`paul_tsai` 都下架，只留 `adam_ou`；舊地址刪除後改掛成 `adam_ou` 的**別名**（別名不收授權費，寄到舊地址的密碼重設信、帳單都會進 adam_ou）。
**順序很重要：先盤點、再刪，最後掛別名。** 用「以 Google 帳號登入」的服務，刪帳號後就登不進去，別名也救不回來，所以要在刪之前移轉。
- [x] **W1 盤點（2026-12-02 AI 在內建瀏覽器看完）**：方案是 **Business Starter 彈性方案**（4 個授權，刪帳號後下個月自動少收，W5 不用做）。adam_ou 是超級管理員。
  - `kelvin_kang`：以 Google 登入的服務 **Cloudflare Dashboard、GitHub、牌理修練所**，另有 iOS Account Manager（iPhone 上的信箱帳號，不用移轉）；雲端硬碟 14 MB、擁有 6 份文件。
  - `bryant_chu`：只有 iOS Account Manager；擁有 3 份文件；**是超級管理員**。
  - `paul_tsai`：只有 iOS Account Manager；雲端硬碟 0；**是超級管理員**。
- [x] **kelvin_kang 已刪除（2026-12-03）**：contact@、support@、info@、kelvin_kang_fb@、kelvin_kang@ 都已改成 adam_ou 的別名；雲端硬碟移轉給 adam_ou；20 天內（到 2026-12-23）可在管理控制台還原。kelvin 的 LinkedIn 已關閉；其餘免費帳號不處理。GitHub 組織帳單信箱已改 adam_ou。
- [x] **GoDaddy（2026-12-03 確認）**：aixmoment.com 的 GoDaddy 帳號是 Adam 的個人 Gmail，不在要刪的帳號上；網域 2028-05-18 到期。
- [ ] **還沒做**：確認 GitHub 組織的 kelvinkang-rgb 移除已生效（12-03 已在網頁送出）；bryant、paul 回「同意」後刪除；刪他們之前先補 adam_ou 救援電話與信箱；確認 amber_li@ 別名要不要留。
- **完整盤點（含 kelvin 信箱、GoDaddy、GitHub 組織）**：見 adam_ou 雲端硬碟文件「Google Workspace 減授權盤點（2026-12-03）」。重點：kelvin 身上掛著 contact@、support@、info@ 等公開別名，刪之前要先搬到 adam_ou；網域註冊商 GoDaddy 的帳號還沒找到。bryant、paul 只需回「同意」，其餘由 Adam 處理。
- [ ] **W2 移轉（只有 kelvin_kang 要做）**：
  - **W2a 先替 adam_ou 補救援資料**：刪掉 bryant、paul 這兩個超級管理員後，adam_ou 會是唯一的管理員。到 https://myaccount.google.com/security 用 adam_ou 補「救援電話」和「救援電子郵件」，之後被鎖住才救得回來。
  - **W2b Cloudflare**：用 kelvin 的 Google 登入 Cloudflare → Manage Account → Members → 邀請 `adam_ou@aixmoment.com` 為 **Super Administrator** → 用 adam_ou 收信接受。之後就不需要 kelvin 這個登入。
  - **W2c GitHub**：告訴 AI 這是哪個 GitHub 帳號（adamou0408 或另一個）。如果是 adamou0408：Settings → Emails 加 adam_ou 並設為 primary，Password and authentication 裡改用 adam_ou 的 Google 登入。
  - **W2d 牌理修練所**：告訴 AI 這是什麼服務；如果不用了就不必移轉。
- [ ] **W3 刪帳號**：管理控制台刪除使用者時，選**把雲端硬碟與日曆資料移轉給 adam_ou**。
- [ ] **W4 掛別名**：刪除後到 adam_ou → 使用者資訊 → 其他電子郵件地址（別名），加 `kelvin_kang`、`bryant_chu`、`paul_tsai`（刪除後可能要等最多 24 小時才加得進去）。
- [x] **W5 確認帳單**：彈性方案（Flexible plan），刪除後自動少收。
- AI 這邊：本機 git 作者已改成 `Adam <adam_ou@aixmoment.com>`（2026-12-02）；W1 清單出來後逐一查各服務的移轉方式；刪除後 30 天內提醒確認沒有漏掉的服務。

- [x] （12-02 GitHub 已寄出移除通知，完成）確認 GitHub 組織已移除 kelvinkang-rgb（12-02「詔雲待辦」工作階段按了移除，當時頁面還沒生效）：https://github.com/orgs/aixmoment/people ，還在就再按 Remove，移不掉找 GitHub Support。

### 刪 Workspace 帳號的 SOP（2026-12-03 kelvin 實際走過，bryant、paul 照做）
前提：本人回「同意」。用電腦的 Claude 桌面版開本機工作階段，AI 在內建瀏覽器開頁面、用會跟著走的紅框帶路；密碼、驗證碼、刪除鍵由 Adam 按，可以復原的設定（例如搬別名）由 AI 代按。
1. **補 adam_ou 救援資料**（只做一次，刪 bryant、paul 前必做，因為之後 adam_ou 是唯一的超級管理員）：https://myaccount.google.com/security
2. **重設密碼並登入**：管理控制台 → 使用者 → 該帳號 → 重設密碼；在窗格用「新增帳號」登入，不會登出 adam_ou。
3. **AI 盤點**：別名（管理控制台使用者資訊）、以 Google 登入的服務（安全性 → 已連結的應用程式）、信箱寄件者統計與收據搜尋。結果寫進雲端硬碟「Google Workspace 減授權盤點」。
4. **只處理重要的**：對外官網與維運服務上的名字（GitHub 組織、Cloudflare、Supabase、網域）。免費試用帳號不逐一刪，之後的信會因別名進 adam_ou。
5. **先搬別名**：從該帳號移除別名 → 加到 adam_ou（馬上生效）。
6. **刪帳號**：「刪除使用者」→ Google 會推「封存」（要付費），按「繼續刪除」→ 雲端硬碟與日曆移轉給 adam_ou →「刪除使用者」。刪完要回使用者清單確認真的消失。
7. **掛別名**：把舊主地址加成 adam_ou 的別名（kelvin 當下就加得上）。
8. 20 天內可在管理控制台還原。

注意：GitHub 移除組織成員要幾分鐘才生效；API 回 204 也一樣要等，網頁會顯示「may take a few minutes」。`gh` 要 `admin:org` 權限（`gh auth refresh -h github.com -s admin:org`，要在 github.com/login/device 輸入驗證碼才算完成）。

## 社群（2026-11-29 決定）
- [ ] （Meta App 開通後，每週約 10 分鐘）錄一段 1–2 分鐘語音，講這週做了什麼；放進 AI 指定的雲端資料夾。只出聲音、不露臉（2026-11-29 決策單）。
- [x] 粉專發文方式：**一次設定 Meta App，之後 AI 透過官方 API 每週自動發 3 篇**。
- [ ] **S4 讓 AI 代發：Aixmoment 粉專＋IG＋Threads（Adam 2026-12-03 選三個都要，約 30–40 分，移到「這週先做」）**：IG 改專業帳號並連到粉專、建 Meta App（粉專、Instagram、Threads 三個使用案例）、授權，權杖用 AI 的憑證表單存（graph.facebook.com、graph.threads.net），不貼對話。**12-06 進度：IG 已是專業帳號、粉專「詔雲科技」已重新啟用；IG 連粉專時 Meta 回「帳號暫時受到限制」，12-08 再試，期間不要反覆嘗試。**步驟見待辦頁 S4；細節沿用 `docs/outreach/social/plan.md` 2.3 第 2、3 步。
- [x] FB：**沿用現有 Aixmoment 粉專**（AI 代為經營，貼文註明 AI 協助撰寫；計畫見 `docs/outreach/social/plan.md`）。
- [x] **先不進別人的社團**，只經營自己的粉專。
- [x] LINE 官方帳號：**沿用團圓的帳號**（A6 結案）。

## 🚨 GitHub Actions 因帳單停跑（2026-12-01 發現，約 3 分鐘）
- [x] **G9 GitHub Actions 用量**（2026-12-01 查清）：不是付款失敗，是 11 月私有 repo 免費 2,000 分鐘用完（團圓 CI 約 136 次為主），帳號設不超額付費所以停跑；12/01 已重置。決定先節省不花錢：主2-建4 改團圓 CI（文件 PR 只跑格式檢查、資料庫測試只在相關檔案變動時跑）。
  - ~~選做：重跑 #87~~（不用了，#87 已在 12-01 合併）
  - 若月中又用完：到 https://github.com/settings/billing/budgets 把 Actions 預算設 US$5，AI 會先回報再請你做。

- [x] **GH-ACT（12-02 18:13 UTC 自行恢復，不用做）Actions 12-01 05:16 UTC 後完全沒觸發（2026-12-02 發現，約 2 分）**：看 https://github.com/settings/billing/usage 的 Actions 分鐘數、https://github.com/adamou0408/yuanxin/settings/actions 是否 Allow all actions；分鐘數用完就設預算 US$5 或回「先不花錢」。擋住團圓 #90 合併。見待辦頁 GH-ACT。

- [x] ~~**SC1 Google Search Console 驗證 aixmoment.com（2026-12-02 Adam 同意，約 5 分）**：用「網域」資源驗證（Cloudflare 自動授權），提交 https://biz.aixmoment.com/sitemap.xml；選做 Bing 從 GSC 匯入。步驟見待辦頁 SC1。取代 11-29「Search Console 暫緩」。~~ 12-06 完成：網域資源早已驗證，AI 補交 biz sitemap；數字見 GOAL.md。

- [x] **EMO1（12-03 完成，正式站已開放）emo 開放使用（2026-12-03 Adam 要求，約 5 分）**：程式已上線（adamou0408/emo#7，ACCESS_CODE 改選用）。你要：① Anthropic Console 對 emo 用的金鑰所在工作區設每月花費上限 ② Cloudflare Pages emo-aixmoment Production 刪 ACCESS_CODE ③ Retry 最新 Production 部署。AI 的 Cloudflare 連線沒有寫入權限。步驟見待辦頁 EMO1。

- [x] ~~**CR1 用 Anthropic 贈送額度跑公司專案（12/4 08:00 前，約 10 分）**：US$165.41 贈送額度 12/4 08:00 到期；步驟見待辦頁 CR1。金鑰只放本機，和 A7 無關。~~ 12-04 到期結案。
- [ ] **EM2 等 Portaly 金流審核**：12-06 開了 https://portaly.cc/aixmoment （公司共用），Adam 以個人身份送審（7–15 工作日）；通過後 AI 加贊助區塊並改 emo brand.js donateUrl。要補件時 Adam 在待辦頁按「卡住了」。
- [x] ~~**EM3 Cloudflare 加 emo 速率限制（約 5 分）**：規則內容見待辦頁 EM3（emo.aixmoment.com、/api/practice/、POST、每 IP 10 秒 8 次、封鎖 10 秒）。~~ 12-06 完成，實測第 9 次起回 429。
- [x] ~~**EM4 Cloudflare 建 emo 的 Turnstile 金鑰（約 5 分，emo D-014）**：網站金鑰貼待辦頁 EM4 補充，密鑰只放 Cloudflare Pages 的 TURNSTILE_SECRET_KEY；步驟見待辦頁 EM4。~~ 12-06 完成（網站金鑰 0x4AAAAAAGhSkrn2BY7E-15L；密鑰已輪替）；emo 程式接驗證待 emo 工作階段做。
- [x] ~~**EM5 emo 預覽網址的測試金鑰（約 5 分，emo D-016）**：Console 建 emo-preview 金鑰，只貼進 Cloudflare Pages Preview 的 ANTHROPIC_API_KEY；步驟見待辦頁 EM5。~~ 12-06 完成，預覽 status ready: true。
- [x] ~~**TY1 團圓工作階段在等你的確認卡（約 2 分）**：建議不按同意，改請它用 STATUS.md＋PR 回報；步驟見待辦頁 TY1。~~ 12-06 完成，團圓已恢復運作。

## ⭐ 這週只做這 3 件（2026-11-30 更新；其他都可以等）
1. **T1 把詢問接口的 token 交給 AI**（約 3 分鐘，步驟見下方 T1）：團圓首批團主申請和 biz 詢問都進這裡，沒有它 AI 讀不到、回不了。
2. **團圓接上正式資料庫**（約 20–30 分，見「團圓上線第一步」）：現在團圓正式站重開就清空，團主的資料存不住。
3. **L1 把機關採購包與名單私下交給合夥人**（約 10 分鐘）：下一筆收入主攻其他地政機關，要合夥人先開口。
- 其餘項目（帳號日、社群、LINE、sgn）**暫緩**，有需要時 AI 會再提出。

## 團圓 S7 開工前的手機測試（約 2 分鐘，不急，12-07 前做即可）
- [ ] **T7 確認 LINE 加好友連結在手機打得開**：找任一個公開的 LINE 官方帳號加好友網址（格式 `https://line.me/R/ti/p/@帳號`），① 貼到 LINE 任一聊天室點一次 ② 用 Safari 或 Chrome 打開一次。兩次都應該跳到「加入好友」畫面。在對話告訴 AI「兩個都可以」或哪一個不行。 12-07 之後再多做一步：用手機打開 https://tuan.aixmoment.com/u/xiaoman-lab 按「加 LINE 好友」按鈕，應該開到 LINE 並顯示「找不到帳號」（示範帳號是虛構的）；如果開到真實的帳號，告訴 AI。

## 🗑️ 刪除兩個 repo（Adam 2026-11-30 決定，約 3 分鐘，AI 沒有刪除權限）
- [x] **R1 刪除 adamou0408/airticket**（公開 repo，規格文件裡有家人真名，先刪這個）：打開 https://github.com/adamou0408/airticket/settings → 拉到最下面 Danger Zone → **Delete this repository** → 照畫面輸入 `adamou0408/airticket` → 確認。
- [x] **R2 刪除 adamou0408/docterserch**：https://github.com/adamou0408/docterserch/settings → 同上，輸入 `adamou0408/docterserch`。
- 2026-11-30 Adam 回報已刪除（瀏覽器開啟為 404）；作品集與全地圖已移除。

## 🌐 讓 AI 幫你操作瀏覽器（做一次就好，約 3 分鐘）
之後的帳號申請、部署、DNS 設定，AI 可以在 Claude 桌面版內建的瀏覽器裡幫你操作，你只要輸入密碼和驗證碼。先完成這一步，讓雲端的 AI 連到你的電腦：
1. 在你的電腦打開 **Claude 桌面版**（不是網頁版），用同一個帳號登入。
2. 左下角帳號 → **Settings** → **Claude Code** → **Remote Control**，開啟它，並選一個資料夾分享（任何一個專案資料夾都可以，不要選家目錄）。
3. 在桌面版裡打開這個對話（標題「biz ▸ 主1」），回覆 AI：「好了」。
4. AI 會跳出連線請求，按允許。之後 AI 開瀏覽器帶你完成 B 區每一段。
- [x] 改用本機桌面版工作階段直接帶內建瀏覽器（2026-12-02），不需要 Remote Control。

## B. 帳號與金鑰：依序做，每段都有 step by step → **`docs/keys-guide.md`**
🔒 = 祕密，只填在 Render 畫面上，不貼到對話裡；🌐 = 公開 ID，可以直接貼給 AI。
**2026-12-02 起 Render connector 已接上**：🌐 的值貼給 AI，AI 直接寫進 Render 環境變數並部署；部署狀態與 log 也由 AI 自己查。🔒 仍由 Adam 在 Render 畫面填。

| 段 | 項目 | 什麼時候 | 狀態 |
|---|---|---|---|
| 1 | Render 部署（🔒 後台密碼）。實際網址 `bizinfo-j3z8.onrender.com`（`bizinfo.onrender.com` 已被別人用走） | **現在** | ☑ 2026-11-29 |
| 2 | Cloudflare DNS：biz → bizinfo-j3z8.onrender.com（DNS only），Render 已驗證、HTTPS 正常 | **現在** | ☑ 2026-11-29 |
| 3 | 第一次登入、刪初始密碼、備份 ENCRYPTION_KEY | **現在** | ☑ 2026-11-29 |
| 4 | Anthropic API Key 🔒（記得設每月花費上限） | 這週 | ☐ |
| 5 | Cal.com 預約連結 🌐 | 這週 | ☐ |
| 6 | GA4 評估 ID 🌐 | 這週 | ☐ |
| 7 | Search Console（DNS TXT＋提交 sitemap） | 這週 | ☐ |
| 8 | Clarity 專案 ID 🌐 | 這週 | ☐ |
| 9 | LINE 官方帳號＋Messaging API 🔒 | AI 開始做 LINE 串接時會通知 | ☐ |
| 10 | Meta 粉專／IG／Threads＋企業驗證＋App Review | 網站上線後就開始（審核要幾週） | ☐ |

## 地政線產品審視（2026-11-29，見 `docs/product-review/2026-11-29-land.md`）
- [x] **L2（2026-11-29 決定）**：示範只用影片；先賣印鑑比對給事務所，定位「送件前自檢」；Adam 遠端代裝＋年度授權；繼承系統表暫停，請合夥人拜訪時問 3 題。原題：（約 3 分鐘）：下週示範用什麼、先賣哪個產品、交付方式、繼承系統表接下來怎麼做。題目在報告第 5 節。
- ~~L3（Adam 選了只用影片，示範站不重新上線）~~ （原本：選了「示範站重新上線」才需要，約 25 分鐘）**：① 到 https://fly.io/app/sign-up 註冊並綁信用卡 ② Google Cloud 建 OAuth 用戶端 ID（AI 可以在內建瀏覽器帶你做）③ 用環境憑證表單交 Fly API token（不要貼在對話裡）。
- （可以等）**L4 詔代書的網站回 530**：自架主機或 cloudflared 沒開。要恢復的話，把那台主機開機或重啟 cloudflared。

## C. 內容素材（只有你有）
- [ ] C1：2～3 個可公開的真實案例數字，或客戶證言。AI 草稿中標 `{{待補}}` 的地方就是要你補的。
- [ ] C2：一張專業形象照或公司 Logo（沒有的話，AI 先用文字版 Logo）。

## D. AI 已經完成、等你看一眼（可以跳過）
- [ ] D1：`docs/business-status-and-roadmap.md`：功能現況、市場工具調查、路線圖
- [ ] D2：對外網站改版前後對照與專業度評估，見 `docs/design-review/README.md`
