# 工作階段交接規則

## 父子關係
- **主工作階段**（主N）：負責選題、開子工作階段、驗收、合併、和 Adam 溝通。同一時間只有一個主工作階段。
- **子工作階段**：由主工作階段用 `create_session` 開出，系統自動記錄父工作階段。一個子工作階段只做一件事，完成後用 `send_message` 回報父工作階段，內容包括分支、commit 編號、驗證結果、待決事項。
- 命名和標籤：
  - 主工作階段：標題 `biz ▸ 主N`，標籤 `biz`、`biz:主`、`biz:主N`。
  - 子工作階段：標題 `biz ▸ 主N ▸ <類型>：<一件事>`，標籤 `biz`、`biz:主N`、`biz:<類型>`。類型是「建置」「驗證」「研究」之一。
- 所有工作階段都登記在 `sessions.md`。

## 什麼時候要交接
任一條件成立，主工作階段就要交接給新的主工作階段：
- context 用量超過 **60 萬 tokens**（上限 100 萬）。
- 已經自動壓縮過一次 context。
- 一個大的里程碑完成，例如正式上線。

子工作階段原則上做完就結束，不交接；做不完時，同樣寫交接文件後回報父工作階段。

## 怎麼交接（主 N → 主 N+1）
1. 停止開新的子工作階段，等手上的子工作階段回報，或在交接文件裡記錄它們的狀態。
2. 寫 `docs/handoff/main-N.md`，內容包括：
   - 目前在飛輪的哪一步
   - 進行中的子工作階段，以及各自在等什麼
   - 這一輪做過的判斷和理由
   - Adam 最近的決定和偏好
   - 下一步建議
3. 更新 `sessions.md`、`OWNER-TODO.md`，commit 並推送。
4. **不要用 `create_session` 開新的主工作階段**（Adam 2026-12-02：側欄會變成 主1 ▸ 主2 ▸ 主3 一層層往下長）。改成在對話裡給 Adam 一段可以直接貼上的開場提示，由 Adam 在 Claude 最上層自己開新的工作階段（約 1 分鐘）。提示要寫明：
   - 你是 biz 的主工作階段「主 N+1」，接手主 N（附舊主的 session id）
   - repo `adamou0408/bdinfo`，分支 `claude/festive-gauss-41mzig`
   - 先讀 `CLAUDE.md`、`docs/flywheel/GOAL.md`、`docs/handoff/main-N.md`，照交接文件「先做」
5. 新主開好後：新主重新訂閱頁面（見下節）、新建綁自己的排程（每日飛輪檢查、每 3 小時補讀、一次性提醒），並用 `send_message` 告訴每個進行中的子工作階段「父工作階段換成主 N+1」；舊主停用自己的排程。
6. 舊主確認新主已接手（sessions.md 有登記、排程在新主名下）後停止接新工作，由新主封存舊主。子工作階段仍由主工作階段用 `create_session` 開，掛在主工作階段底下。

## 交接時必做：重新訂閱頁面（2026-11-29）
新的主工作階段第一件事，用 ArtifactComments `action: "watch"` 加 `url` 重新訂閱下列頁面，確認回應是「registered」（只看到 restored 不算）：
- 決策單 https://claude.ai/artifact/FpQxbPbSeGoLLoMKtQKQZE （Adam 按送出就叫醒主工作階段）
- 全地圖 https://claude.ai/artifact/AeD4b49TbvqsF4oD1YBK18
- 運作模式 https://claude.ai/artifact/RQpddKvDPtMjM17BRkRmWS
- 待辦頁 https://claude.ai/artifact/NwAVZNTMxr4C5ZZidK7tAC
每日排程（目前 trig_012YZqkGPPnopvq8CJybH2kj，綁主4）與每 3 小時補讀（trig_01SG3MwAMNVQmytCU9DVoEtF）也要轉到新的工作階段：排程不能改指向，要新建一個指向新工作階段的排程，再停用舊的。
- 2026-12-04 主4 實測：在 Adam 電腦上跑的工作階段（bridge 環境）呼叫 watch 會回 `no_address`／not_armed，頁面送出叫不醒它；這種情況就靠每 3 小時補讀排程，不必重試。另一個排程的 prompt 只能由它綁定的工作階段自己改，別的工作階段只能停用或改名。
