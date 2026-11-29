# 後台 Google／LINE 登入（2026-11-29）

分支：`claude/festive-gauss-41mzig-oauth`。沒有資料庫 schema 變更。

## 做了什麼
- `src/lib/auth-providers.ts`：`GOOGLE_CLIENT_ID`＋`GOOGLE_CLIENT_SECRET` 都有設才啟用 Google；`LINE_LOGIN_CHANNEL_ID`＋`LINE_LOGIN_CHANNEL_SECRET` 都有設才啟用 LINE（scope 加 `email`）。沒設就照舊只有帳密。
- `src/lib/oauth-allowlist.ts`：允許清單判斷（純函式，有單元測試 `tests/unit/oauth-allowlist.test.ts`）。
  - email 必須在 `ADMIN_EMAILS`（逗號分隔，不分大小寫）內，否則 `/login?error=not_allowed`。
  - Google 的 `email_verified` 不是真 → `unverified`。
  - LINE 沒給 email（email 權限申請還沒通過）→ `line_no_email`，登入頁顯示「LINE 沒有提供 email…請改用 Google 或帳號密碼登入」。
- `src/lib/auth.ts`：允許的人對應資料庫同 email 使用者（沿用角色）；沒有就建立為 admin，密碼欄存一組隨機雜湊（這個帳號只能用 OAuth 登入）。帳密登入保留當備援。
- 登入頁：`page.tsx`（伺服器端讀環境變數，`force-dynamic`）＋`login-form.tsx`（按鈕只在啟用時顯示）。沒有 middleware，edge runtime 不受影響。
- `render.yaml`：`ADMIN_EMAILS=adam@aixmoment.com`、四個 OAuth key（`sync: false`）。`.env.example` 同步。
- 截圖：`docs/design-review/oauth/`（390／1280、LINE 無 email 錯誤、隱私頁段落）。

Callback URL：`https://biz.aixmoment.com/api/auth/callback/google`、`https://biz.aixmoment.com/api/auth/callback/line`。

## LINE email 權限申請要的截圖（OWNER-TODO G2 第 4 步）
LINE 要一張「隱私政策中說明 email 用途」的截圖。用這段：

- 網址：https://biz.aixmoment.com/privacy#login （這個分支部署後才會有）
- 段落標題：**管理後台登入（Google／LINE）**
- 內容：「本網站的管理後台只開放詔雲科技授權的人員登入，可以用 Google 或 LINE 帳號登入。登入時我們向 Google 或 LINE 取得您的 email、名稱和帳號識別碼。email 僅用於確認登入者的身分，比對是否為授權人員；不會用於行銷、不會寄送廣告，也不會提供給第三方。未授權的 email 會被拒絕登入，我們不保存它。」
- 可直接上傳的參考圖：`docs/design-review/oauth/privacy-login-section-390.png`（本機 dev 畫面；部署後用手機開上面網址重截一張更好，網址列要看得到 biz.aixmoment.com）。

## 上線後檢查
1. Render 填好金鑰 → 重新部署 → 開 https://biz.aixmoment.com/login 應出現對應按鈕。
2. 用 adam@aixmoment.com 的 Google 登入 → 進 /dashboard。
3. 用別的 Google 帳號登入 → 回登入頁顯示「這個帳號沒有後台權限」。
4. LINE 在 email 權限通過前登入 → 顯示 LINE 沒有提供 email 的說明。
