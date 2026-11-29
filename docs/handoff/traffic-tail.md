# 流量統計收尾：公開頁零 cookie、保留期、頻率上限（2026-11-29）

> 子工作階段「主1-建13」（父：主1）。補 `docs/handoff/owned-traffic.md`「已知限制」的三項，讓隱私頁 `/privacy#traffic` 寫的話屬實。

## 做了什麼

### 1. 公開頁不再設任何 cookie
- 根 layout（`src/app/layout.tsx`）拿掉 next-auth 的 `SessionProvider`。
- 新增 `src/app/dashboard/layout.tsx` 和 `src/app/login/layout.tsx`，只在這兩個路由包 `SessionProvider`（後台各頁的 `useSession` 都在 `/dashboard` 底下；登入頁的 `signIn` 不需要 provider，但包著無妨）。
- 結果：`/`、`/portfolio`、`/notes`、`/notes/*`、`/privacy` 不再呼叫 `/api/auth/session`，也就不會拿到 `next-auth.csrf-token`／`callback-url`。
- 之後新增需要登入的路由，要放在 `/dashboard` 底下，或自己加同樣的 layout。

### 2. 保留期
- `page_views` 保留 **13 個月**（常數在 `src/lib/traffic-retention.ts`，隱私頁直接引用，改一處兩邊同步）。隱私頁原本沒寫期限，已在 `/privacy#traffic` 加一條：「這些瀏覽紀錄保存 13 個月，到期後在每日清除時刪除。同一來源短時間內送出過多紀錄時，超過的部分不記錄。」
- `src/services/traffic.ts` 新增 `retentionCutoff()`（台北日期往前 13 個月，月底不存在就取該月最後一天）和 `purgeTraffic()`：刪 `day < cutoff` 的 `page_views`、刪今天以外的 `traffic_salts`。
- 接在既有每日清除排程 `scheduler.scheduleDataExpiry()`（每天 03:00，和潛在客戶到期刪除同一個工作）。

### 3. `/api/track` 頻率上限
- 同一來源每分鐘最多記 60 筆（`TRACK_LIMIT_PER_MINUTE`），超過的照樣回 204，但不寫入。
- 來源 key = SHA-256(`rate|當日鹽|IP`)，只放在記憶體，每分鐘整批換新；不存 IP 原值，也不寫資料庫。換 User-Agent 不能繞過（key 不含 UA）。
- 限制：多台機器時各算各的（上限會變寬鬆）；Render 目前單台，夠用。

### Migration
- 沒有 schema 變更，沒有新增 migration（`prisma migrate diff` 對 0001–0004 無差異）。

## 驗證（2026-11-29）
- `npx tsc --noEmit` 通過；`npx jest` 13 檔、135 個測試全過（`tests/unit/traffic.test.ts` 新增 5 個：頻率上限、換 UA 不能繞過、下一分鐘重算、key 不含 IP、13 個月期限與月底、`purgeTraffic` 的刪除條件）。
- `npm run build` 通過。
- 本機 PostgreSQL 16 跑 `prisma migrate deploy` 後，`next start`（正式建置）：
  - curl 五個公開頁：回應都沒有 `Set-Cookie`。
  - Playwright（390 寬、iPhone UA）依序開五個公開頁：每頁 `document.cookie` 為空、瀏覽器 cookie jar 0 個、沒有任何 `/api/auth/*` 請求、沒有回應帶 `Set-Cookie`；`page_views` 照常每頁一筆。
  - 登入流程：`/login` 填帳密 → 轉到 `/dashboard`，拿到 `next-auth.session-token`，後台「本週流量」卡正常顯示。
  - 同一 IP（`x-forwarded-for`）連送 70 次 `/api/track`：70 次都回 204，資料庫只多 60 筆。
- `next dev` 重跑同一套檢查，結果相同，主控台沒有錯誤，390 寬沒有橫向捲動。
- 截圖：`docs/design-review/traffic-tail/`（home、portfolio、notes、文章頁、privacy、隱私頁流量段、login、dashboard，皆 390）。dashboard 圖裡的 `/rate-test` 60 筆是本機測頻率上限的假資料。

## 請主1 注意
- 隱私頁新增一條「保存 13 個月」；如果 Adam 想要別的期限，只改 `src/lib/traffic-retention.ts`。
- 上線後可用瀏覽器開 https://biz.aixmoment.com/notes ，開發者工具 Application → Cookies 應該是空的（前提是沒設 GA4／Clarity 的 ID；有設的話那些工具本身會設 cookie，隱私頁已有對應的條件段）。
