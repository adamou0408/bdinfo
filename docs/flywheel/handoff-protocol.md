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
4. 用 `create_session` 開「主 N+1」，提示寫明：先讀 `CLAUDE.md`、`docs/flywheel/GOAL.md`、`docs/handoff/main-N.md`。
5. 把排程（飛輪檢查）轉到新的主工作階段，並停用舊的排程。
6. 告訴 Adam 新主工作階段的連結；舊的主工作階段不再接新工作。

## 交接時必做：重新訂閱頁面（2026-11-29）
新的主工作階段第一件事，用 ArtifactComments `action: "watch"` 加 `url` 重新訂閱下列頁面，確認回應是「registered」（只看到 restored 不算）：
- 決策單 https://claude.ai/artifact/FpQxbPbSeGoLLoMKtQKQZE （Adam 按送出就叫醒主工作階段）
- 全地圖 https://claude.ai/artifact/AeD4b49TbvqsF4oD1YBK18
- 運作模式 https://claude.ai/artifact/RQpddKvDPtMjM17BRkRmWS
每日排程（目前 trig_01FybZ8TLokKuhf3xmLTYRed）也要轉到新的工作階段：排程不能改指向，要新建一個指向新工作階段的排程，再停用舊的。
