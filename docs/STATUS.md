# bdinfo 現況（STATUS）

> AI 開在這個 repo 時先讀這份，再讀 `CLAUDE.md`、`docs/OWNER-TODO.md`、`docs/flywheel/GOAL.md`。

## 目前狀態（2026-11-30）
- biz.aixmoment.com：首頁、作品、文章區（/notes）、詢問表單、後台（Google／LINE 登入）、第一方流量統計已上線。
- **公司共用層（2026-11-29）**：biz 可收其他網站（aixmoment.com 與白名單子網域）的流量（`/t.js` → `/api/track`，帶 site）與詢問（`/api/inquiries` 跨站，帶 source_site）；週報與後台依網站分組。各網站要加的一行與 CSP：`docs/handoff/shared-intake.md`。
- **詢問表單精簡＋文章結尾誠實區塊（2026-11-29）**：表單 4 個必填（稱呼、email 或電話、行業、一句話需求），表單上方寫「1 個工作天內回覆」「第一次 30 分鐘線上盤點，不推銷」；每篇 /notes 結尾共用「哪些情況不適合找我們」＋一個行動呼籲。API 向下相容舊欄位。交接：`docs/handoff/trust-form.md`。
- **本週文章（2026-11-30）**：`/notes/batch-trace-drill`「一個成品批號，多久查得到原料從哪來：自己先做一次追溯演練」（傳產實務，引用全國法規資料庫《食品及其相關產品追溯追蹤系統管理辦法》第 4、8 條）。正式文章現在可連 gov.tw 當資料來源（`tests/unit/notes.test.ts`）。截圖 `docs/handoff/note-batch-trace-*.png`。
- **本週團購主文章（2026-12-03）**：`/notes/before-you-take-a-group-buy`「這檔值得開嗎？接團前跟廠商確認的七件事」（新產品線 `tuan`＝團購主實務）。frontmatter 加 `audience: host` 的文章，結尾改成團圓首批團主招募（`src/components/site/host-cta.tsx`，連 tuan.aixmoment.com/founding-hosts，帶 utm_source=biz、utm_campaign），不顯示 biz 起價。招募頁條件改了要同步改 host-cta。截圖 `docs/handoff/note-host-checklist-*.png`。
- **當季導流文章（2026-12-06，PR 未合併）**：`/notes/year-end-review-manager-prep`「年終考核面談怎麼開口：主管談績效前先準備的幾件事」與 `/notes/lower-rating-talk-to-manager`「考績不如預期，怎麼找主管談」（新產品線 `work`＝職場溝通）。frontmatter `audience: emo` ＋ `situation:` 的文章，結尾改成心靈健身房區塊（`src/components/site/emo-cta.tsx`，「先跟 AI 練一次」連 emo.aixmoment.com，`?situation=` 預填情境，帶 utm_source=biz、utm_campaign=emo-season），不顯示 biz 起價與「不適合找我們」；emo 文章字數 1,200–1,800（其他仍 600–1,000）。合併後這兩篇會成為首頁「實務筆記」最新 3 篇中的兩篇。截圖 `docs/handoff/note-emo-*.png`。
- **起價上線（2026-11-30）**：Adam 決策單定「單一流程工具 15 萬元起（含稅，含安裝與教育訓練）；3 萬元以下的一次性小改不接」。首頁「合作流程」下方與每篇文章結尾行動按鈕上方同一行：「單一流程工具 15 萬元起（含稅，含安裝與教育訓練），30 分鐘盤點後給書面報價。」文章結尾第 2 點改為「預算在 30,000 元以下的一次性小改」。首頁 FAQ「費用怎麼算？」（含 FAQ JSON-LD）也寫上起價。改價只改 `src/lib/pricing.ts`。截圖 `docs/design-review/starting-price/`。
- 地政線：地政士名單匯入、合夥人資料包、印鑑比對示範影片已完成。
- **新（未上線）**：地政「線上申辦前文件檢查」需求測試。文章是草稿（`src/content/notes/online-filing-precheck.md`，`draft: true`，不會出現在正式站）；示範頁 `/demo/land-precheck`（虛構資料、noindex、不在導覽）。交接見 `docs/handoff/land-online-precheck.md`。
- **新（未寄出）**：團圓團主一對一邀請備妥（`docs/outreach/tuan/host-invite-2026-12.md`）：選人標準、第一週 10 位候選與客製草稿、寄送流程。等 OWNER-TODO M2（Gmail 預設寄件人）完成才寄，每週最多 10 封。

## 下一步
1. 合夥人看審閱稿 `docs/outreach/land/online-precheck-draft.md`（OWNER-TODO L2），依回饋改稿後拿掉 `draft: true` 上線。
2. 看 `/demo/land-precheck` 流量與 `utmCampaign = land-online` 的詢問，判斷這個需求值不值得做。
3. 各網站（官網、estate、parking、emo、tuan）照 `docs/handoff/shared-intake.md` 接上 `/t.js` 與詢問 API（在各自 repo 做）。
4. 起價已上線（2026-11-30）。4 週後（約 2026-12-28）比較文章閱讀→填表比例與詢問是否符合起價（見 trust-form.md）。
5. 下週文章：照 `docs/handoff/owned-traffic.md`「之後 AI 怎麼新增一篇文章」，主題避開現有 8 篇。
6. 其他進行中事項見 `docs/flywheel/sessions.md` 與 `docs/OWNER-TODO.md`。
