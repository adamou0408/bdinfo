# 交接：主3 → 主4（2026-12-04）

主3：session_01W8bP5Lns7ikWqpqeHHaEig，分支 `claude/main-3`（每次都已合併回 main）。交接原因：context 約 60 萬 tokens。
**新規則**：主4 由 Adam 在 Claude 最上層自己開（見 `docs/flywheel/handoff-protocol.md`），不是主3 用 create_session 開。

## 先做
1. 讀 `CLAUDE.md`、`docs/flywheel/GOAL.md`、本檔。
2. ArtifactComments `watch` 重新訂閱，確認 registered：決策單 https://claude.ai/artifact/FpQxbPbSeGoLLoMKtQKQZE 、待辦頁 https://claude.ai/artifact/NwAVZNTMxr4C5ZZidK7tAC 、全地圖 https://claude.ai/artifact/AeD4b49TbvqsF4oD1YBK18 。
3. 新建綁自己的排程（排程不能改指向，主3 的要停用）：
   - 每日飛輪檢查：照 `list_triggers` 裡 trig_015VA4adaVxz87haES6p8Q2y 的 prompt 與 cron（台北 09:23）新建，建好後 update_trigger 把舊的 enabled=false。
   - 每 3 小時補讀：照 trig_01JswefhABuF3R7jQXPAy7ec 新建並停用舊的。
   - 一次性：2027-01-05 09:40（台北）地政「跨直轄市申請部分登記項目」試辦複查（trig_01GGZBnYHwNbjadjzLFDnjJY，綁主3；主4 新建一個、刪掉舊的）。
4. send_message 告訴子工作階段 主2-建4（session_01W8bP5HwmpWPnXSQt4Un6rU，團圓）你是新的父工作階段。
5. `docs/flywheel/sessions.md` 登記自己；主3 那列標「交接給主4」，然後 archive_session 封存主3。
6. 每次被叫醒先 Artifact read 決策單與待辦頁（頁面喚醒不可靠）。

## 進行中
| 誰 | 在做 | 在等什麼 |
|---|---|---|
| 主2-建4（yuanxin） | 待命；12-07 10:13 自動喚醒合併 #86（S7 團主頁 LINE 按鈕） | 三個訊號：Adam 回 q-tuan-prod-site、第一位真團主申請、合夥人或廠商提出需要 |
| emo 產品工作階段（Adam 自己開，可能還沒開） | 用 flywheel 讓 emo 變好（開場提示見主3 12-03 對話；emo `docs/STATUS.md` 有「下一步」） | 會用 send_message 回報 biz 主工作階段 |

## 這輪做過的（12-02～12-04）
- 交接規則改成 Adam 開新主（PR #21）；封存主1、主2 與 4 個已完成的 biz 工作階段。
- biz 文章：團購主「接團前跟廠商確認的七件事」上線；`audience: host` 的文章結尾導團圓招募（HostCta）。
- 待辦：SC1（Google Search Console）、S4 改成粉專＋IG＋Threads 代發並移到這週先做（Adam 12-03 選三個都要）。EMO1 完成。GH-ACT、GH87 結案（Actions 12-02 自行恢復）。
- emo：ACCESS_CODE 改選用並上線（emo #7），Adam 已刪正式站 ACCESS_CODE，開放使用中。flywheel 0.5.1 core 裝在 emo（emo #8）；bdinfo 不裝。
- emo 定位檢視：`docs/advisor/2026-12-03-emo-positioning.md`；決策單 4 題（q-emo-position、q-emo-cost、q-emo-cap-hit 的 due 是 2026-12-10，逾期照建議做；q-emo-trainers 對外，不設期限）。
- emo 推廣素材：`docs/outreach/emo/open-launch-2026-12.md`（LINE、Threads/FB、LinkedIn 文案）、`docs/outreach/emo/ig/` 輪播 3 張。
- 協進會：臺中市工商發展投資策進會 12-03 回「目前無需求」→ 停止聯絡（contact-log）。另兩家未回。

## 待 Adam
- 決策單：q-tuan-prod-site（不設期限）、emo 4 題。
- 待辦頁「這週先做」：S4（社群代發三平台）、SC1、L1、L4。CR1 的贈送額度已在 12-04 08:00 到期。
- emo 的 Anthropic 每月上限金額（Adam 還沒告訴 AI，記到 resources.md）。

## 數字（12-04 早上）
- 本週（11/30 起）全站 43 位訪客、53 次瀏覽；Facebook 帶來 8、Google 2、Bing 2；emo 首頁 15 次。詢問 0。

## 下一步建議
1. Adam 回 emo 題目後，把結果寫回 emo `docs/STATUS.md`（決定往下游寫）。
2. S4 做完：先發測試貼文，再發 emo 輪播（`docs/outreach/emo/ig/`）。
3. 下週（12-07 週）照節奏寫 2 篇 biz 文章；SC1 有數字後照搜尋字選題。
4. 12-07 確認團圓 #86 合併部署。
