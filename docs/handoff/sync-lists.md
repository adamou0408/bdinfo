# 交接：各 repo 加「待同步回 bdinfo」清單（2026-11-30）

子工作階段「主2-建3」（session_01W8bP5KdCfeDm3dwY6UM4rh），母工作階段「主2」。分支 `claude/festive-gauss-41mzig-sync-lists`。

## 改了什麼（每個 repo 相同，只改文件）
- `CLAUDE.md`「飛輪銜接」段：在「Adam 要做的事」下一行加：Adam 只開本 repo 時做的決定記進 `docs/open-questions.md`（沒有就建）或 `docs/decisions/`，並在 `docs/STATUS.md` 的「待同步回 bdinfo」加一行（日期＋一句話）；Adam 的新待辦也先寫那裡，由 bdinfo 主工作階段同步後清空。
- 同段「Adam 要做的事：寫在 bdinfo OWNER-TODO，本 repo 不另開清單」後面補「（例外：Adam 只開本 repo 時，見下一行）」，避免兩行互相矛盾。
- `docs/STATUS.md` 結尾加「## 待同步回 bdinfo」，內容「（目前沒有）」。
- 各 repo 分支都叫 `claude/sync-back-list`，squash 合併。沒有另寫各 repo 的 `docs/handoff/`（5 行文件變更，PR 說明即交接）。

## 各 repo 結果
| repo | PR | 狀態 |
|---|---|---|
| aixmoment/sealcompare | #9 | 已合併 fbe94b7a（無 CI） |
| adamou0408/parking | #7 | 已合併 65466bd2（CI 綠） |
| adamou0408/emo | #6 | **未合併**：emo 的 CLAUDE.md 規定子工作階段不得合併、由 emo 主工作階段合併。CI 綠，請主2（或 emo 主工作階段）合併 |
| aixmoment/aixmoment.github.io | #9 | 已合併 1db43dce（CI 綠） |
| adamou0408/estate | #5 | 已合併 7e4b023c（CI 綠） |
| adamou0408/text2data | #3 | 已合併 0ca6f982（預設分支 `claude/exciting-davinci-8byo2u`，無 CI） |
| adamou0408/reqagent | #3 | 已合併 a2939adb（預設分支 `claude/init-req-repo-OZ1qH`，無 CI） |
| adamou0408/book | #3 | 已合併 575d9100（預設分支 `claude/loving-carson-gpzuin`，無 CI） |
| adamou0408/docterserch | #4 | 已合併 e8269990。CI「Tests」「Validate Specs」紅，但 main 與 11-29 的文件 PR 本來就紅（非本次造成） |
| adamou0408/airticket | #4 | 已合併 96cd7aaa。CI「Tests」紅，同上為既有問題 |
| aixmoment/hule | #5 | 已合併 8306ba82（CI 綠；未碰 .env PR） |
| adamou0408/amber-stash | #8 | 已合併 b4ec5aa3（CI verify 綠；純文件，不需 Tier 4） |
| aixmoment/pplrelation | #3 | 已合併 5acb020b（無 CI） |
| adamou0408/vlm | #4 | **未合併**：vlm CLAUDE.md 規定「全綠才 push／合併，紅燈停下回報」。smoke 在 main 自 2026-11-29 起就紅（06-14 最後一次綠），非本次造成。請主2 決定：直接合併（建議，純文件）或先修 smoke |
| adamou0408/landflow | #3 | 已合併 7336f7a7（CI 綠） |

## 略過
- adamou0408/bdinfo：沒有 `docs/STATUS.md`，依指示略過。
- adamou0408/yuanxin、adamou0408/signoff-platform：依指示不動。
- 名單內 15 個 repo 都有「飛輪銜接」段，沒有因缺段而略過的。

## 待處理（給主2）
- emo #6、vlm #4 合併。
- docterserch／airticket 的 Tests、vlm 的 smoke 長期紅燈，若要維護作品集可另開子工作階段修。
