# 公司帳號日（Adam 2026-11-29 決策單選「集中」）

> 一次把公司共用的帳號設定好，之後新產品只加網址。約 1–1.5 小時（第 0 段先做），用電腦做（2FA 要手機）。
> 密碼、密鑰**只貼在 Render 畫面或密碼管理器**，不要貼到對話。每做完一段，回 AI 一句「第 N 段好了」。
> 為什麼集中：見 `docs/strategy/shared-platform.md`。

## 第 0 段：先做最影響收入的兩件（約 8 分）
1. Gmail 寄件人改成 adam@：照 `docs/OWNER-TODO.md`「寄件地址改成 adam@aixmoment.com」那段。做完 AI 就開始代寄協進會的信、回覆詢問。
2. 詢問 token：AI 會在對話跳出憑證表單（主機 biz.aixmoment.com）；值從 https://dashboard.render.com → `bizinfo` → Environment → `INTAKE_API_TOKEN` 旁的眼睛圖示複製，貼進表單。做完全地圖的流量與詢問數字就會出現。

> 加速：開始前在 Claude 桌面版 → Settings → Claude Code → Remote Control 把一個資料夾分享給這個工作階段，AI 就能用內建瀏覽器代點不需要密碼的步驟，你只做登入、2FA、付款。

## 第 1 段：Render，一個帳號、一組共用設定（約 25 分）
1. 團圓資料庫：照 yuanxin repo `docs/handoff/p1-production-infra.md` 做（走 A 共用 bizinfo-db 主機，或 B 新開）。確認 https://tuan.aixmoment.com/api/health 顯示 `"database":"postgres"`。
2. 建共用設定：https://dashboard.render.com → 左側 **Env Groups** → **New Environment Group**，名稱 `aixmoment-shared` → 先不填值，按 **Create**。
3. 連到兩個服務：`bizinfo` → **Environment** → **Link Environment Group** → 選 `aixmoment-shared`；`tuanyuan` 做一樣的事。
   之後第 2、3 段拿到的值，都填在這個 group，兩個網站同時生效。

## 第 2 段：Google 登入，公司一組（約 10 分）
照 `docs/OWNER-TODO.md` 的 **G1** 做，只改兩處：
- 第 3 步的「已授權的重新導向 URI」填 `https://biz.aixmoment.com/api/auth/callback/google`（之後別的產品要用，AI 會請你加一行）。
- 第 4 步的值填到 `aixmoment-shared` group：`GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`。

## 第 3 段：LINE，同一個 provider 底下（約 20 分）
1. 登入：照 OWNER-TODO 的 **G2** 建 provider `詔雲科技` 和 LINE Login channel。Callback URL 一次填兩行：
   - `https://biz.aixmoment.com/api/auth/callback/line`
   - `https://tuan.aixmoment.com/api/auth/line/callback`
2. 值填到 `aixmoment-shared` group，**同一組值填兩種名稱**（兩個網站的程式各用一種）：
   `LINE_LOGIN_CHANNEL_ID`、`LINE_LOGIN_CHANNEL_SECRET`、`LINE_CHANNEL_ID`、`LINE_CHANNEL_SECRET`。
3. 官方帳號（公司只開一個，用標籤分產品）：https://manager.line.biz → **建立帳號**，名稱 `團圓`（2026-11-29 決定）→ 建好後 **設定 → Messaging API → 啟用**，provider 選 `詔雲科技`（一定要選同一個，登入和官方帳號才能連起來）。
4. 官方帳號首頁複製「加入好友」網址，填到 group：`LINE_OA_ADD_FRIEND_URL`。

## 第 4 段：Meta，一個 App 管 FB、IG、Threads（約 20 分，審核要等幾週）
1. 手機開 IG → 設定 → **帳號類型和工具 → 切換為專業帳號**，再到 **帳號中心** 連結 Aixmoment 粉專。
2. 照 `docs/keys-guide.md` **第 10 段**建立 Meta App；權限一次勾 FB 粉專、IG、Threads 發文。送審說明和錄影腳本 AI 會準備。

## 第 5 段：Google 商家檔案（約 10 分＋等驗證）
https://business.google.com → 用 adam@aixmoment.com 建立 → 商家名稱 `詔雲科技` → 類別「軟體公司」→ 只服務客戶、不顯示地址（填服務區域）→ 網站 `https://biz.aixmoment.com` → 依畫面完成驗證（影片或明信片，數天）。

## 做完後 AI 會做的
- biz 與團圓改讀共用設定、開啟 Google／LINE 登入，部署後確認。
- 所有網站的詢問表單與流量都送到 biz（各產品帶來源），全地圖的漏斗自動填數字。
- resources.md 登記 `aixmoment-shared` 裡的金鑰名稱（不記值）。
