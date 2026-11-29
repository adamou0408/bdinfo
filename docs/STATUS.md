# bdinfo 現況（STATUS）

> AI 開在這個 repo 時先讀這份，再讀 `CLAUDE.md`、`docs/OWNER-TODO.md`、`docs/flywheel/GOAL.md`。

## 目前狀態（2026-11-29）
- biz.aixmoment.com：首頁、作品、文章區（/notes）、詢問表單、後台（Google／LINE 登入）、第一方流量統計已上線。
- **公司共用層（2026-11-29）**：biz 可收其他網站（aixmoment.com 與白名單子網域）的流量（`/t.js` → `/api/track`，帶 site）與詢問（`/api/inquiries` 跨站，帶 source_site）；週報與後台依網站分組。各網站要加的一行與 CSP：`docs/handoff/shared-intake.md`。
- 地政線：地政士名單匯入、合夥人資料包、印鑑比對示範影片已完成。
- **新（未上線）**：地政「線上申辦前文件檢查」需求測試。文章是草稿（`src/content/notes/online-filing-precheck.md`，`draft: true`，不會出現在正式站）；示範頁 `/demo/land-precheck`（虛構資料、noindex、不在導覽）。交接見 `docs/handoff/land-online-precheck.md`。

## 下一步
1. 合夥人看審閱稿 `docs/outreach/land/online-precheck-draft.md`（OWNER-TODO L2），依回饋改稿後拿掉 `draft: true` 上線。
2. 看 `/demo/land-precheck` 流量與 `utmCampaign = land-online` 的詢問，判斷這個需求值不值得做。
3. 各網站（官網、estate、parking、emo、tuan）照 `docs/handoff/shared-intake.md` 接上 `/t.js` 與詢問 API（在各自 repo 做）。
4. 其他進行中事項見 `docs/flywheel/sessions.md` 與 `docs/OWNER-TODO.md`。
