# 交接：主2 → 主3（2026-12-02）

主2：session_01W8bP5M1LiZakzkFpQeJGZz，分支 `claude/festive-gauss-41mzig`（已合併回 main）。交接原因：Adam 要求收攏、重開工作階段。

## 先做（照 handoff-protocol.md）
1. 讀 `CLAUDE.md`、`docs/flywheel/GOAL.md`、本檔。
2. ArtifactComments `watch` 重新訂閱，確認回應是 registered：
   - 決策單 https://claude.ai/artifact/FpQxbPbSeGoLLoMKtQKQZE （`docs/flywheel/decisions.html`）
   - 待辦頁 https://claude.ai/artifact/NwAVZNTMxr4C5ZZidK7tAC （`docs/flywheel/todo.html`）
   - 全地圖 https://claude.ai/artifact/AeD4b49TbvqsF4oD1YBK18 （`docs/flywheel/map.html`）
3. **頁面喚醒不可靠**（12-02 兩次 Adam 送出都沒叫醒主2）：每次被叫醒或排程時先 Artifact read 兩頁看 submitted／reported。
4. 發布頁面前，若頁面被 Adam 或別的工作階段改過，以線上 state 為底合併再發布（publish 被拒時它會附最新版）。

## 飛輪在哪一步
- 方向（決策單 q-m12-focus，12-02）：收入線優先（第一家機關續約、第二家機關採購包）；團圓不暫停但只補「團主申請到跑完第一團」的缺口；自有流量加碼為每週 2 篇 biz 文章（傳產 1、團購主 1）。本週（11/30 週）只有 1 篇（11-30 上線），還差 1 篇團購主文章。
- 量測：T1 完成，`/api/inquiries`、`/api/traffic/weekly` 可讀。11/30–12/2 訪客 27、瀏覽 34；詢問只有 1 筆內部測試（已標處理）。
- 外聯：協進會第一批 3 封 12-02 已寄（contact-log）。Gmail connector 會把網址改寫成 google.com/url 轉址；之後一律寫全形點網址（biz．aixmoment．com），每批第 1 封寄後用 get_message RAW 檢查（CLAUDE.md 已寫）。Adam 12-02：維持這個做法，外寄可恢復。

## 進行中的子工作階段
| 誰 | 在做 | 在等什麼 |
|---|---|---|
| 主2-建4 session_01W8bP5HwmpWPnXSQt4Un6rU（yuanxin） | ① fix：/founding-hosts、/for-vendors、/legal/* 不顯示示範橫幅＋外部團「出貨時通知我」文案；② 團主旅程盤點 `docs/research/host-journey-2026-12.md` 與審核作業手冊草稿（docs/host-services/）跟下一個文件 PR；③ #86（S7 LINE 按鈕）12-07 自動合併並把探針 4 記成已驗證；④ 之後測試加速（改程式 PR 目標 15 分以下） | 決策單 q-tuan-prod-site（Adam 回之前不動部署設定）。**主3 要用 send_message 告訴它你是新的父工作階段。** |

已封存：主2-建1～建3、建5、研1、顧1、外1。

## 待 Adam
- 決策單 **q-tuan-prod-site**（open，不設逾期）：第一位真團主放哪個站。現在 tuan.aixmoment.com 是示範模式，有免密碼管理員身分，真團主不能放。建議 tuan 轉正式站只開外部連結團、不留示範站。
- 待辦頁「這週先做」：L1（採購包交合夥人）、L4（第一家機關交付日／到期日／付款驗收／訓練時數，續約要用）、**CR1 Anthropic 贈送額度 US$165.41 在 12/4 08:00 到期**（12/3 20:30 有一次性提醒排程 trig_01MepqVDM5utW6zSp3hQkCDU，會叫醒主2：請主3 刪掉它並自己建一個新的，或在 12/3 晚上自己提醒一次）。
- 其他見待辦頁與 `docs/OWNER-TODO.md`。

## 團主一對一邀請（決策單 q-m12-tuan-reach，12-02）
- 準備好了：`docs/outreach/tuan/host-invite-2026-12.md`（10 位候選、範本、流程；信箱不進 repo，寄當天從對方公開頁取得）。
- **還不能寄**：要等 ① 招募頁拿掉示範橫幅（主2-建4 fix）② q-tuan-prod-site 決定並把正式站備好（否則申請通過的團主無處可放）。每週 ≤10 封、7 天最多提醒一次、拒絕永不再聯絡、記 contact-log。

## 這輪的判斷與 Adam 的決定（12-01～12-02）
- 12-01 月檢：獨立顧問 `docs/advisor/2026-12-01-monthly-review.md`；市場複查在 `docs/strategy/expertise-and-expansion.md` 第 4 節；預測紀錄整理；2027-01-05 有地政試辦複查提醒（trig_013mctXMbW2kVnJfei8nekno，綁主2：主3 請重建）。
- 決策：q-m12-focus（收入線＋團主旅程＋文章 2 篇）、q-m12-tuan-reach（一對一邀請＋自有流量）、q-m12-todo-trim（維持現狀，Adam 會找時間一起做完）。
- **7 天逾期規則**（Adam 12-02 同意）：可逆的新題目設 due，逾期照建議做並標 assumed；花錢、對外、不可逆的照舊等。見 GOAL.md 檢查清單第 6 點。
- flywheel repo 維持公開（new-project.md 的例外）；bdinfo 不安裝 flywheel 工具包。
- A7（biz 的 ANTHROPIC_API_KEY 月預算）暫緩到要開 biz 後台 AI 功能時。
- GitHub Actions：11 月免費 2,000 分鐘用完（不是付款失敗）；團圓 CI 已改成依變動檔案跑（yuanxin #88）。
- 待辦頁加了「請 AI 幫我操作」：收到 help 時 list_computer_folders → request_computer_folder，或請 Adam 在 Claude 桌面版開本機工作階段。

## 下一步建議
1. 讀兩頁 → 告訴主2-建4 換父工作階段。
2. 寫本週第 2 篇 biz 文章（給團購主），或在 12-06 前補上。
3. 協進會有回信就照外聯規則回覆（報價前問 Adam）。
4. q-tuan-prod-site 有答案後：開正式站（或照 Adam 選的），再開始團主邀請。
5. 12-07：確認 #86 合併部署。
