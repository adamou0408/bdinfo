# 主1 → 主2 交接（2026-11-29 晚）

交接原因：context 約 63 萬 tokens，超過 60 萬。Adam 同時回到家可用 Claude 桌面版的內建瀏覽器。

## 先讀
`CLAUDE.md` → `docs/flywheel/GOAL.md`（方向、拉式原則、視角清單） → 本檔 → `docs/flywheel/thinking-lenses.md` → `docs/flywheel/lessons.md` → `docs/OWNER-TODO.md` → `docs/flywheel/sessions.md`。
分支：bdinfo `claude/festive-gauss-41mzig`（所有飛輪文件在這裡；main 上只有程式合併）。

## 目前方向（2026-11-29 決策單，以 GOAL.md 為準）
- 主軸：「把專業做成產品」的工作室。**下一筆收入主攻其他地政機關**：印鑑比對 15 萬含稅（含系統、一年授權、安裝訓練），合夥人接觸，AI 備文件（aixmoment/sealcompare `docs/agency/`，含簽呈說明），報價前問 Adam；續約價未定。
- 團圓：驗證到 **2027-11-29**（沒有第一團廠商＋綠界特店就降為作品集）。示範站有分享、累積數據、廠商說明頁 /for-vendors。yuanxin 子工作階段 session_01W8bP5K5wipAQ4iBZugNqDD 待命。
- 自有流量：biz 每週一篇文章；所有自家網站（官網、estate、parking、emo）的流量與詢問已集中到 biz（團圓用自己的 /api/views）。社群策略 `docs/outreach/social/strategy-2026-12.md`（IG Reels 為主、連結不放本文、觀看者 5 題、Adam 只出聲音）等 Meta App。
- 公司共用層：集中帳號與主機，程式不合併；Adam 要做「公司帳號日」`docs/flywheel/account-day.md`（第 0 段先做 Gmail 寄件人與詢問 token）。
- 能用現成的就不自己寫（`docs/strategy/oss-leverage.md`）；銷售心理學原則 `docs/strategy/sales-psychology.md`；市場評估 `docs/strategy/expertise-and-expansion.md`；顧問報告 `docs/advisor/2026-11-29-direction-review.md`。

## 決策單上等 Adam 的題目（open）
q-biz-price（biz 公開起價）、q-acq-first（第一個獲客活動，建議團圓首批 10 位團主免平台費）、q-acq-budget（每月現金預算，建議先 0）。選了之後：起價填進 bdinfo `SMALL_JOB_BUDGET_TWD` 與服務頁；名額活動交 yuanxin 子工作階段做招募頁（銷售心理學三點已轉達）。

## Adam 的待辦重點
第 1 批：Gmail 寄件人 adam@、詢問 token、團圓 5 個問題轉第一個客戶、手機測 LINE 分享。第 2 批：公司帳號日。第 3 批：L1、L2（地政文章稿給合夥人）、L3（機關採購包給合夥人）。

## 瀏覽器
這個雲端工作階段連不到 Adam 電腦：`list_computer_folders` 顯示 aixmoment 電腦的 bdinfo、ask、aixmoment.github.io 都是 `not_available`（電腦沒有提供給雲端工作階段，可能是 Claude 桌面版要更新）。建議 Adam 直接在桌面版開本機的 bdinfo 資料夾當「瀏覽器助手」工作階段，照 account-day.md 代點不需要密碼的步驟。

## 已知小事
- main 上 sessions.md 有子工作階段誤記「主1-建15」（實為建17），合併分支時以分支版本為準。
- sealcompare PR #1（事務所交付包）合併時 package_release 公鑰段會衝突，改讀 license-public-key.b64。
- hule#2 等 Adam 備份 .env 後自己合併。

## 交接後主2 要做
1. ArtifactComments watch 重新訂閱三個頁面（handoff-protocol.md）。
2. 每日排程改為 trig_01FybZ8TLokKuhf3xmLTYRed（指向主2，台北 09:23）；舊的 trig_01B4aNYXT7fKmmhwzz2ufXpJ 已停用。
3. 在 sessions.md 登記自己；用 send_message 告訴 yuanxin 子工作階段新的父工作階段 id。
