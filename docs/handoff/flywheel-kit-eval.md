# 交接：flywheel 工具包評估與「逾期照建議做」規則

> 給主工作階段（主2）。來源工作階段：session_01W8bP5KsTuZzVEzdJHMQxk3（Adam 直接開的，分支 `claude/youthful-keller-8e0qda`，2026-12-02）。

## 背景
Adam 問 `adamou0408/flywheel`（0.5.1，開發流程工具包）對 bdinfo 有沒有幫助。

## 結論（Adam 已同意）
- **bdinfo 不安裝。** flywheel 解決的是單一 repo 內「需求 → 例子 → 規格 → 測試 → 實作」的流程；bdinfo 的瓶頸是流量與洽談，而且已有 `.req-framework` 與 `docs/flywheel/`，再裝會多一套狀態檔。
- flywheel 適合裝在實際寫程式的產品 repo，下一個新 repo 可以先試（屆時再改 `new-project.md`）。
- 對照 `claude/festive-gauss-41mzig` 後，flywheel 的三個做法只有一個是 bdinfo 沒有的：

| flywheel 的做法 | bdinfo 現況 | 處理 |
|---|---|---|
| 學到的事集中一份（KNOWHOW） | 已有 `docs/flywheel/lessons.md` | 不動 |
| 工作帳本（LEDGER） | `metrics.md` 護欄已有「Adam 的時間」「卡住天數」，`predictions.md` 記決策結果 | 不動，不另開帳本 |
| 每個問題有預設答案與期限，逾期照預設做 | **沒有**：決策單有建議選項，但 Adam 沒回就一直等 | 加下面的規則 |

## 請主2 套用：逾期照建議做（只限可逆的題目）
Adam 2026-12-02 同意：可逆的題目逾期照建議做；花錢、對外、不可逆的照舊等他。

1. **出題時分類。** 同時符合下列四項才算可逆：不花錢、不對外（不寄信、不公開發文、不改對外價格或條款）、不刪資料、之後一個提交就能改回。其他都算不可逆。
2. **可逆的題目**：state 加 `"due": "YYYY-MM-DD"`（出題日加 7 天），並在 `why` 最後加一句「YYYY-MM-DD 前沒回，AI 會照建議做，之後可以改。」Adam 看到的卡片上一定要有這句。
3. **不可逆的題目**：不寫 `due`，一直等。
4. **每日檢查讀決策單時**：`open` 且 `due` 已過的題目，照建議選項執行，寫 `status: "done"`、`choice` 為建議選項、`"assumed": true`，`result` 開頭寫「逾期照建議做，可以改：」。當天在全地圖或回報裡列出這些題目。
5. **Adam 事後改答案**：照新答案重做，並在 `lessons.md` 記一筆。
6. **不追溯**：現在開著的 3 題（q-m12-focus、q-m12-tuan-reach、q-m12-todo-trim）出題時沒有寫期限，照舊等 Adam。

要改的地方：
- `docs/flywheel/GOAL.md` 飛輪檢查清單第 6 點後面加上述規則。
- `CLAUDE.md` 決策單那一條加一句指向 GOAL.md 的規則。
- `docs/flywheel/decisions.html` 的 `statusCard`：`q.assumed` 為真時，「你選了：」改成「逾期，AI 照建議做了：」。現在的寫法會把 AI 代選的顯示成 Adam 選的。
- `docs/flywheel/metrics.md` 護欄可加一列「逾期照建議做的題數／事後被改的題數」，用來看這條規則有沒有省到 Adam 的時間。

本工作階段沒有動決策單，也沒有動 `docs/flywheel/` 的檔案，避免和主2 的分支衝突。

## 其他要同步的
- **新待辦 A14（原誤編 A12；Adam 2026-12-02 決定維持公開，已結案）**：`adamou0408/flywheel` 目前是公開 repo（不用登入就能複製），`new-project.md` 規定預設私有。內容沒看到金鑰或客戶資料。已寫進本分支的 `docs/OWNER-TODO.md`（A12），請同步到待辦頁。
- **登記**：請在 `sessions.md` 加一列：Adam 直開｜session_01W8bP5KsTuZzVEzdJHMQxk3｜—｜評估 flywheel 工具包｜claude/youthful-keller-8e0qda｜完成（2026-12-02）。
- **注意**：`main` 的 `docs/flywheel/` 與 `docs/STATUS.md` 比主2 分支舊很多（決策單 state 還是 2026-11-29c）。Adam 直接開 bdinfo 的新工作階段會從 main 開始，讀到舊狀態。建議主2 定期把 `docs/` 合併回 main。

## 後續（2026-12-02 已完成）
- 主2 已套用「逾期照建議做」規則並合併回 main（adamou0408/bdinfo#17）。
- Adam 決定 flywheel 維持公開（A14 結案）。
- Gmail connector 會把信中網址改寫成 Google 轉址連結；對外信一律用全形點網址（Adam 2026-12-02：維持現狀）。規則已在 CLAUDE.md 外聯條與 lessons.md。
