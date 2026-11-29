# 帳號與金鑰申請指南（step by step）

> 依照下面的順序做，做完一段就跟 AI 說「第 N 段好了」。
> 各家畫面的按鈕文字可能和這裡寫的略有不同。卡住時截圖給 AI，**截圖前先把金鑰遮住**。

## 先記住：哪些可以貼給 AI，哪些不行

| 類型 | 例子 | 怎麼交給 AI |
|---|---|---|
| 🔒 **祕密**（等於密碼） | 後台密碼、Anthropic API Key、LINE Channel secret 與 access token、Meta App Secret 與 token | **只填在 Render 畫面上**，絕對不要貼在對話、email、LINE 裡。跟 AI 說「填好了」就好 |
| 🌐 公開 ID | Cal.com 預約網址、GA4 的評估 ID（G-開頭）、Clarity 專案 ID | 可以直接貼給 AI，也可以自己填進 Render |

在 Render 改環境變數的共通步驟：
1. 打開 dashboard.render.com，進入服務 **bizinfo**。
2. 點左側 **Environment**。
3. 找到欄位，填上值。
4. 按 **Save, rebuild, and deploy**。`NEXT_PUBLIC_` 開頭的值要重新建置才會生效。

---

## 第 1 段：部署網站到 Render（約 10 分鐘，現在做）
1. 打開 https://dashboard.render.com ，用你建團圓示範站（tuan）的同一個帳號登入。
2. 右上角按 **New** → 選 **Blueprint**。
3. 在 repo 清單找 **adamou0408/bdinfo**。
   - **找不到的話**：點 **Configure GitHub** 或 **Connect account**，會跳到 GitHub。
   - 在 **Repository access** 加入 `bdinfo`，按 **Save**，再回到 Render。
4. 選 `bdinfo` 後：
   - **Branch** 選 `main`。
   - **Blueprint Name** 填 `bizinfo`。
5. 畫面會列出兩項資源：網站 `bizinfo`、資料庫 `bizinfo-db`。下方有幾個欄位要你填：
   - `ADMIN_INITIAL_PASSWORD` 🔒：自己想一組**至少 12 個字元**的密碼，先存進密碼管理器再填。這是後台的登入密碼。
   - `ANTHROPIC_API_KEY`、`NEXT_PUBLIC_BOOKING_URL`、`NEXT_PUBLIC_GA_ID`、`NEXT_PUBLIC_CLARITY_ID`：**先留空**，後面幾段再填。
6. 畫面會顯示方案和費用（網站 starter、資料庫 basic）。確認可以接受後，按 **Apply** 或 **Deploy Blueprint**。
7. 等 5～10 分鐘，直到服務頁上方顯示 **Live**。
8. 用瀏覽器打開 `https://bizinfo-j3z8.onrender.com/api/health`，看到 `{"ok":true,...}` 就成功了。

## 第 2 段：綁定網址 biz.aixmoment.com（約 5 分鐘＋等待生效）
1. 打開 https://dash.cloudflare.com → 點 **aixmoment.com** → 左側 **DNS** → **Records** → **Add record**。
2. 依序填：
   - Type：`CNAME`
   - Name：`biz`
   - Target：`bizinfo-j3z8.onrender.com`
   - **Proxy status：點成灰色雲朵（DNS only）**。這步很重要，橘色雲朵的話 Render 發不了 HTTPS 憑證。
3. 按 **Save**。
4. 回到 Render → `bizinfo` → **Settings** → **Custom Domains**，等 `biz.aixmoment.com` 顯示已驗證，通常幾分鐘到 1 小時。
   - 一直顯示 Waiting 的話，按那一列右邊的重新驗證（圓形箭頭），和當初 tuan 的處理方式一樣。
5. 打開 https://biz.aixmoment.com ，看到新網站就完成了。

## 第 3 段：第一次登入與收尾（約 3 分鐘）
1. 打開 https://biz.aixmoment.com/login ，用 `adam@aixmoment.com` 和第 1 段設定的密碼登入。
2. 回到 Render → `bizinfo` → **Environment**，刪掉 `ADMIN_INITIAL_PASSWORD` 這一列，按 **Save changes**。
   - 帳號已經建立了，留著這個值反而有風險。
3. 同一頁找到 `ENCRYPTION_KEY` 🔒，點眼睛圖示顯示內容，複製到密碼管理器，標題寫「bizinfo ENCRYPTION_KEY」。
   - **這把金鑰遺失的話，加密的客戶聯絡資訊就永遠解不開。**
4. 跟 AI 說「第 3 段好了」。AI 會檢查正式站，並跑第一次名單匯入。

---

## 第 4 段：Anthropic API Key，讓 AI 寫社群貼文（約 5 分鐘）
1. 打開 https://console.anthropic.com ，建議用 `adam@aixmoment.com` 註冊或登入。
2. **Settings** → **Billing**：加入信用卡，先儲值少量金額。
3. **Settings** → **Limits**：設定**每月花費上限**，填你能接受的金額，避免意外超支。
4. **Settings** → **API Keys** → **Create Key**，名稱填 `bizinfo-render`，按建立。
   - 金鑰**只會顯示這一次**，馬上複製。
5. 到 Render 的 `ANTHROPIC_API_KEY` 🔒 貼上，按 **Save, rebuild, and deploy**。
6. 跟 AI 說「第 4 段好了」，**不要貼金鑰**。
- ⚠️ 如果你以前在 Zeabur 放過 Anthropic 金鑰：在同一頁找到那把舊金鑰，按 **Disable** 或 **Delete** 撤銷。

## 第 5 段：Cal.com 線上預約，讓「預約盤點」按鈕直接約時間（約 10 分鐘）
1. 打開 https://cal.com → **Sign up**，可以直接用 Google 帳號（adam@aixmoment.com）。
2. 設定使用者名稱，例如 `aixmoment`，時區選 **Asia/Taipei**。
3. 依提示連結 **Google Calendar**，已經有行程的時段就不會被預約。
4. **Event Types** → **New**：
   - 標題：`30 分鐘流程盤點`
   - 時長：30 分鐘
   - 地點：選 Google Meet
5. 儲存後，複製活動連結，類似 `https://cal.com/aixmoment/30min`。
6. 🌐 把這個連結直接貼給 AI，或自己填到 Render 的 `NEXT_PUBLIC_BOOKING_URL`。

## 第 6 段：Google Analytics 4，看網站流量（約 5 分鐘）
1. 打開 https://analytics.google.com → 左下角齒輪 **管理** → **建立** → **資源**。
2. 資源名稱填 `biz.aixmoment.com`，時區選「台灣」，貨幣選「新台幣」，按下一步。商家資訊照實勾選，按 **建立**。
3. 選 **網站**：網址填 `biz.aixmoment.com`，串流名稱填 `biz`，按 **建立串流**。
4. 複製畫面右上角的 **評估 ID**（`G-` 開頭）。
5. 🌐 把評估 ID 貼給 AI，或自己填到 Render 的 `NEXT_PUBLIC_GA_ID`。

## 第 7 段：Google Search Console，讓 Google 收錄網站（約 5 分鐘）
1. 打開 https://search.google.com/search-console → **新增資源** → 選左邊的 **網域**，輸入 `aixmoment.com`。
   - 這樣一次涵蓋 biz、tuan、estate、parking 所有子網域。
   - 如果以前驗證過 aixmoment.com，直接跳到步驟 5。
2. 畫面會給一段 `google-site-verification=...` 的文字，複製起來。
3. Cloudflare → aixmoment.com → **DNS** → **Add record**：
   - Type：`TXT`
   - Name：`@`
   - Content：貼上剛才複製的文字
   - 按 **Save**
4. 回 Search Console 按 **驗證**。DNS 生效可能要幾分鐘，失敗就等一下再按。
5. 左側 **Sitemap** → 輸入 `https://biz.aixmoment.com/sitemap.xml` → **提交**。
6. 跟 AI 說「第 7 段好了」。

## 第 8 段：Microsoft Clarity，看訪客怎麼點、捲到哪裡（約 3 分鐘）
1. 打開 https://clarity.microsoft.com → 用 Google 帳號登入 → **New project**。
2. 名稱填 `biz`，網址填 `https://biz.aixmoment.com`，按 **Add new project**。
3. 安裝方式選 **Install manually**，或從 **Settings** → **Overview** 找到 **Project ID**（一串英數字）。
4. 🌐 把 Project ID 貼給 AI，或自己填到 Render 的 `NEXT_PUBLIC_CLARITY_ID`。
5. 加分項：**Settings** → **Setup** → **Google Analytics integration**，連結第 6 段的 GA4。

---

## 第 9 段：LINE 官方帳號＋Messaging API（AI 開始做 LINE 串接時再做）
1. 打開 https://manager.line.biz ，用 LINE 帳號或商用帳號登入 → **建立 LINE 官方帳號**。
   - 帳號名稱：`詔雲科技`
   - 業種：選「企業服務」或「資訊科技」相關的類別
2. 進入剛建立的帳號 → 右上角 **設定** → 左側 **Messaging API** → **啟用 Messaging API**。
   - 系統會要你選或建立 **Provider**，名稱填 `詔雲科技`。
3. 啟用後同一頁會顯示 **Channel ID** 和 **Channel secret** 🔒。
4. 打開 https://developers.line.biz/console → 選 Provider「詔雲科技」→ 點這個 channel → **Messaging API** 分頁 → 拉到最下面 **Channel access token (long-lived)** → **Issue** 🔒。
5. **Webhook URL 先不要填**，等 AI 做好後會告訴你要填的網址。
6. 🔒 **Channel secret** 和 **access token** 填到 Render 的 `LINE_CHANNEL_SECRET`、`LINE_CHANNEL_ACCESS_TOKEN`。AI 加好這兩個欄位時會通知你。
- 方案先用免費的輕用量方案（每月 200 則推播；**回覆訊息不計費**）。價格以 LINE 官方公告為準。

## 第 10 段：Meta（FB 粉專、IG、Threads）發文權限（最花時間，網站上線後再做）
Meta 要經過審核，前後可能要幾週，所以建議網站上線後就開始。AI 會幫你準備送審需要的說明文字和操作錄影腳本。
1. **IG 改成專業帳號**：IG App → 個人檔案 → 右上選單 → **設定和隱私** → **帳號類型和工具** → **切換為專業帳號** → 選 **商家**。
2. **IG 連結 FB 粉專**：FB 粉專 Aixmoment → **設定** → **已連結的帳號** → **Instagram** → 連結 @aixmoment。
3. **建立企業管理平台**：打開 https://business.facebook.com → 建立「詔雲科技」→ 把粉專和 IG 加進來。
   - 接著到 **安全中心** → **開始驗證**，用公司登記資料（統編 60637873）做**企業驗證**。正式權限需要通過這一步。
4. **建立 App**：打開 https://developers.facebook.com → **我的應用程式** → **建立應用程式**。
   - 使用案例勾「管理粉絲專頁」「Instagram API」「Threads API」。
   - 連結上一步建立的企業管理平台。
5. **App Review（送審）**：AI 會給你：
   - 要申請哪些權限
   - 每個權限的用途說明
   - 錄影腳本
   - 隱私權政策網址：`https://biz.aixmoment.com/privacy`
6. 🔒 App Secret 和 token 只填在 Render。
