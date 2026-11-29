# 交接：網站詢問表單＋給 AI 的詢問接口（2026-11-29）

分支 `claude/festive-gauss-41mzig-inquiry`（從 `claude/festive-gauss-41mzig` 開出）。
依據：Adam 決定「網站詢問改成表單、直接進名單，由 AI 先回覆、約時間，報價前才問 Adam」（`docs/OWNER-TODO.md` 市場管道）。

## 做了什麼
| 項目 | 內容 | 位置 |
|---|---|---|
| 表單 | 首頁和作品頁底部的行動區（`#contact`）改成表單：稱呼、email、想解決的事（必填）＋公司名稱（選填）。頁首「預約盤點」和首頁主按鈕都捲到表單。表單下方一句個資說明連到 `/privacy#inquiry`，並保留 mailto（有設 `NEXT_PUBLIC_BOOKING_URL` 時換成預約連結）當備用。送出後顯示「已收到，會在 1 個工作天內回覆」 | `src/components/site/inquiry-form.tsx`、`site-chrome.tsx`（`CtaBand`、`SiteHeader`） |
| 防垃圾 | ①隱藏欄位 `website`（honeypot）：有值就回成功但不寫入 ②同一 IP 每小時最多 5 次（`INQUIRY_HOURLY_LIMIT`），超過回 429 | `src/services/inquiry.ts` |
| 寫進 CRM | 先用 email 找名單（email 加密存放，另存一個 HMAC 標籤 `emailh:…` 用來比對），找不到再用公司名稱完全相同找（例如已從商工登記匯入的公司）；都沒有就新建名單（來源「網站詢問」，沒填公司就叫「王小姐（個人）」）。併入既有名單時只補空的聯絡欄位、加標籤 `source:網站詢問`。每次送出記一筆互動（訊息／網站表單）和一筆詢問紀錄，更新最後往來日與到期日 | `prismaInquiryStore.save` |
| AI 接口 | `GET /api/inquiries?status=new`、`POST /api/inquiries/[id]/handled`，`Authorization: Bearer <INTAKE_API_TOKEN>`；沒設 token（或少於 16 字）一律 401；比對先各自 SHA-256 再 `timingSafeEqual` | `src/app/api/inquiries/`、`src/lib/intake-auth.ts` |
| 隱私頁 | 新增「網站詢問」段落（`#inquiry`）：收集哪些資料、IP 只存換算碼、用途、AI 協助回覆並在信末註明、報價簽約由 Adam 確認、保存期沿用 `LEAD_RETENTION_YEARS` | `src/app/privacy/page.tsx` |
| 設定 | `render.yaml` 加 `INTAKE_API_TOKEN`（`generateValue: true`）；`.env.example` 也列出 | |

### 頻率上限的取捨
記在資料庫（`inquiries.ip_hash`＋`created_at` 索引），不放記憶體：重啟、部署、多開一台都不會歸零；代價是每次送出多一次 count 查詢，以目前的量可忽略。IP 只存 HMAC（用 `ENCRYPTION_KEY`），不能還原。
IP 取 `X-Forwarded-For` 的第一個值；這個值客戶端可以偽造，所以頻率上限只擋一般的重複送出，主要的機器人防線是 honeypot。若之後真的被灌，再加 Cloudflare Turnstile。

## Migration
`prisma/migrations/0003_inquiries`：新增 `inquiries` 表（外鍵 `lead_id` → `leads`，`ON DELETE CASCADE`）和兩個索引。只有新增。名單被每日清除或申請刪除時，詢問紀錄跟著刪。本機已 `migrate deploy`，`prisma migrate diff` 和 schema 無差異。

## 主工作階段怎麼用（每天一次）
前提：Adam 完成 OWNER-TODO **M1**，把 Render 上 `INTAKE_API_TOKEN` 的值存進這個雲端環境的憑證（`request_credential`，主機 `biz.aixmoment.com`、類型 bearer）。存好後代理會自動帶 `Authorization: Bearer …`，指令裡**不用寫 token**；本機測試才自己帶。

```bash
# 1. 拉新詢問（依時間由舊到新，預設最多 50 筆；status 可用 new｜handled｜all，limit 最大 200）
curl -s https://biz.aixmoment.com/api/inquiries?status=new
# 回傳
# {"data":[{"id":"3c6b…","status":"new","createdAt":"2026-11-29T06:04:29.165Z","handledAt":null,
#   "lead":{"id":"5c45…","companyName":"測試公司A","pipelineStage":"discovered","source":"網站詢問"},
#   "name":"王小姐","email":"wang@example.com","company":"測試公司A","message":"想解決的事…"}]}

# 2. 用 Adam 的 Gmail 回信（信末「本信由 AI 協助撰寫」；不報價），記到 docs/outreach/contact-log.md

# 3. 標成已處理，並記一筆互動（summary 必填；type 預設 message、channel 預設 email；result 選填）
curl -s -X POST https://biz.aixmoment.com/api/inquiries/3c6b…/handled \
  -H 'Content-Type: application/json' \
  -d '{"summary":"已回信，提議 12/2 14:00 或 12/3 10:00 視訊","result":"等對方回覆"}'
# → {"ok":true,"interactionId":"…"}；已處理過 → 409；找不到 → 404；沒帶 token 或錯 → 401
```

本機測試：`INTAKE_API_TOKEN=至少16字 npx next dev`，再加 `-H "Authorization: Bearer $INTAKE_API_TOKEN"`。

## 驗證
- `npx tsc --noEmit` 通過；`npx jest` 10 套件、92 個測試通過（新增 `tests/unit/inquiry.test.ts` 22 個：表單驗證、honeypot、頻率上限與 IP 只存雜湊、寫入 CRM（新建／用 email 併入／用公司名併入、email 加密）、接口驗證（沒設 token、錯 token、正確 token）、handled 的 200／404／409／400）；`npm run build` 通過。
- 本機 PostgreSQL 16＋`next dev`，Playwright 實際操作：空白送出顯示三個欄位錯誤、填好送出看到「已收到…」，390／1280 都沒有橫向捲動；作品頁頁首按鈕指向 `#contact`。curl：無 token 401、錯 token 401、正確 token 拿到解密後的聯絡資訊；handled 第一次 200、第二次 409；honeypot 回成功但資料庫沒有新增；同一 IP 第 6 次 429。資料庫確認 `contact_info` 是密文、互動與詢問都有寫入。
- 截圖：`docs/design-review/inquiry/`（`home-form-*`、`home-form-errors-*`、`home-form-done-*`、`portfolio-form-*`、`privacy-inquiry-*`，各 390／1280）。

## 已知限制
- 沒有寄信通知 Adam（Adam 選的是 AI 每天拉）；最慢約 24 小時才回覆，符合頁面寫的「1 個工作天」，但週末送出的要到週一。
- 後台名單詳情頁會看到「網站詢問：…」互動，但沒有獨立的「詢問」列表畫面（AI 用接口就夠，暫不做）。
- 一個 email 送多次會各記一筆詢問，AI 拉的時候要依 `lead.id` 合併回覆。
