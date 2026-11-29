# 交接：biz 審視報告裡「不需要 Adam 決定」的 7 個缺陷（2026-11-29）

來源：`docs/product-review/2026-11-29-biz.md`。分支 `claude/festive-gauss-41mzig-biz-fixes`。
沒有做（等 Adam 決定）：網站詢問表單、寄信通知、合夥人帳號、指標修改、社群。

## 每項修了什麼
| # | 缺陷 | 修法 | 位置 |
|---|---|---|---|
| 1 | `/dashboard/leads/[id]` 404 | 新增詳情頁：聯絡方式（解密後的地址、傳真）、產業／縣市／公會、資料來源連結、取得日／最後往來／保存到、人名提醒；六個階段按鈕；記一筆互動（方式、管道、內容、結果）；往來紀錄。改階段會自動記一筆「階段：A → B」備註並更新最後往來日 | `src/app/dashboard/leads/[id]/page.tsx`、`src/app/api/leads/[id]/route.ts` |
| 2 | 產業篩選選項對不上、沒有縣市 | 新增 `GET /api/leads/facets`，產業和縣市選項直接從資料庫實際的值產生（附筆數）；列表 API 加 `city` 參數（比對 `city:臺中市` 標籤）；商工登記的名單之後也會加縣市標籤 | `src/app/api/leads/facets/route.ts`、`src/app/api/leads/route.ts`、`src/services/lead-scraper.ts` |
| 3 | 「需要跟進」算進從沒接觸的名單 | 規則改成：有往來紀錄、還沒結案、最後往來超過 7 天。摘要和提醒 API 共用同一個函式 | `src/lib/lead-rules.ts`（`followUpWhere`） |
| 4 | 商工查詢固定 `$skip=0` | 每個關鍵字記住自己的位移，存在新表 `app_state`（key `gcis.offsets`）；每天讀下一頁，讀到不足一頁就回到 0（重新從頭找新登記的公司）；某關鍵字失敗時位移不動、隔天重試；名單存完才存位移 | `GovBusinessDataSource`、`src/services/lead-ingest.ts` |
| 5 | 匯入失敗只寫 log | 每次匯入寫一筆 `ingest_runs`（觸發方式、ok／partial／failed、抓到／新增／已存在、各來源筆數與錯誤、時間）；後台首頁顯示「上次匯入」，失敗來源用黃／紅底列出 | `prisma/schema.prisma`、`src/app/api/pipeline/summary/route.ts`、`src/app/dashboard/page.tsx` |
| 6 | 隱私頁不一致 | 補地政士開業資料來源與授權；保存期統一成「最後往來（沒有往來從取得日起算）滿 2 年刪除」，網站隱私頁、地政士個資告知、spec 三邊一致；流量分析段落改成跟 `<Analytics />` 同一個判斷，沒設 ID 就寫「目前沒有使用」 | `src/app/privacy/page.tsx`、`src/components/site/analytics.tsx`、`docs/outreach/land/privacy-notice.md`、`specs/market-development-tool/spec.md` |
| 7 | 過期清除只標記、不含沒互動的名單 | 每日 03:00 真的刪除：最後往來（或取得日）超過 2 年、非成交客戶；加上原本的刪除申請。互動紀錄跟著 Cascade 刪除。新名單建立時、每次互動、每次改階段都更新 `expiresAt` | `src/lib/lead-rules.ts`（`purgeLeads`）、`src/services/scheduler.ts` |

保存期限是 2 年（以地政士個資告知為準），常數 `LEAD_RETENTION_YEARS` 在 `src/lib/lead-rules.ts`；隱私頁直接讀這個常數，測試會檢查個資告知的文字也是同一個數字。

## Migration
`prisma/migrations/0002_ingest_runs_app_state`：新增 `ingest_runs`、`app_state` 兩張表，`leads.industry` 加索引。只有新增，不改舊資料。正式站 `scripts/start.sh` 會跑 `prisma migrate deploy`。

## 已知限制
- 正式站現有的商工登記名單沒有縣市標籤（地址是加密的，SQL 補不了），只有之後新匯入的有；地政士名單本來就有。
- 正式站現有名單的 `expiresAt` 是空的，但刪除規則看的是 `createdAt`／`lastInteractionAt`，不受影響；最早要到 2028 年才會有名單被刪。
- 商工 API 的 `$skip` 上限沒有實測；若某關鍵字結果非常多，要很多天才會繞完一輪。

## 驗證
- `npx tsc --noEmit` 通過；`npx jest` 9 套件、70 個測試通過（新增 `tests/unit/lead-rules.test.ts`，`lead-scraper.test.ts` 加分頁、匯入紀錄測試）；`npm run build` 通過。
- 本機 PostgreSQL＋`next dev`，假資料「測試地政士事務所1～3」等 6 筆，Playwright 實際登入操作：篩「地政／代書＋臺中市」得 2 筆、詳情頁改階段與記互動成功、390px 沒有橫向捲動。截圖在 `docs/design-review/biz-fixes/`。
