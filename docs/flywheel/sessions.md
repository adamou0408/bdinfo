# 工作階段登記表

| 代號 | 工作階段 ID | 父工作階段 | 角色 | 分支 | 狀態 |
|---|---|---|---|---|---|
| 主0 | session_01W8bP5JkTCd9t4KKKnVir54 | — | 原始工作階段：商業模式調研、上線準備 | claude/keen-goldberg-r2uuvp | 已交接，停止接新工作（2026-11-29） |
| 主1 | session_01W8bP5H3jTk4rD9A9KWFyuU | 主0（交接） | 主工作階段：盤點全部 repo、建立飛輪 | claude/festive-gauss-41mzig | 已交接給主2（2026-11-29，context 約 63 萬）；主3 依 Adam 指示封存（2026-12-02） |
| 主2 | session_01W8bP5M1LiZakzkFpQeJGZz | 主1（交接） | 主工作階段（接手主1，交接文件 docs/handoff/main-1.md） | claude/festive-gauss-41mzig | 交接給主3（2026-12-02，docs/handoff/main-2.md）；排程已轉主3；主3 依 Adam 指示封存（2026-12-02） |
| 主1-建1 | session_01W8bP5Kn7hiit1ee8XgaYea | 主1 | 建置：地政士事務所名單來源 | claude/festive-gauss-41mzig-land-leads | 完成 9a80a5c1，主1 獨立驗證（tsc、42 測試）後合併、封存（2026-11-29） |
| 主1-建2 | session_01W8bP5JUnsmE1NGgS8WS2PZ | 主1 | 建置：作品頁依產品線分組 | claude/festive-gauss-41mzig-portfolio-lines | 完成 899189fc，主1 已驗收合併、封存（2026-11-29） |
| 主1-研1 | session_01W8bP5LaYD1SggfJawZGp3G | 主1 | 研究：emo 與 book 的推廣路徑 | claude/festive-gauss-41mzig-emo-book | 完成 4b1a0658，主1 驗收合併、封存（2026-11-29） |
| 主1-建3 | session_01W8bP5HhvP1JmBdNGVrQBP3 | 主1 | 建置：漫畫書投稿包與國藝會草稿 | claude/festive-gauss-41mzig-book-submit | 完成 13b276fa，主1 驗收合併、封存（2026-11-29） |
| 主1-建4 | session_01W8bP5Hq9xAZ8WuHSupuGnP | 主1 | 建置：emo 講師合作包 | claude/festive-gauss-41mzig-emo-partner | 完成 3c699fbf，主1 驗收合併、封存（2026-11-29） |
| 主1-建5 | session_01W8bP5KzPPPBr95sD4CYsy5 | 主1 | 建置：給合夥人的地政線資料包 | claude/festive-gauss-41mzig-land-pack | 完成 0eec654d，主1 驗證（53 測試）後合併、封存（2026-11-29） |
| 主1-審1 | session_01W8bP5LvwYQZ3HdhUBmQeur | 主1 | 審視：bdinfo 與 biz 網站 | claude/festive-gauss-41mzig-review-biz | 完成 9a6c3d9a，主1 驗收合併、封存（2026-11-29） |
| 主1-審2 | session_01W8bP5LMhYVJRC69q7ppgva | 主1 | 審視：地政線四產品可賣程度 | claude/festive-gauss-41mzig-review-land | 完成 78ec288b，主1 驗收合併、封存（2026-11-29） |
| 主1-建6 | session_01W8bP5GtSrm1Wgxbxy7pu3N | 主1 | 建置：印鑑比對示範影片（sealcompare repo） | aixmoment/sealcompare: claude/demo-video | 完成 fbc101a（影片 2:04、4.6MB），已交給 Adam，封存（2026-11-29） |
| 主1-建7 | session_01W8bP5M9qgTkxygqPRAQXYf | 主1 | 建置：印鑑比對事務所交付最小配套（sealcompare repo） | aixmoment/sealcompare: claude/firm-delivery | 完成 17f1b32，開 PR aixmoment/sealcompare#1 待 Adam 同意合併，封存（2026-11-29） |
| 主1-建8 | session_01W8bP5LEFKLy9LPnuJJSLfm | 主1 | 建置：修 biz 審視找到的缺陷 | claude/festive-gauss-41mzig-biz-fixes | 完成 3e6e8fd9，主1 驗證（tsc、70 測試、build、看截圖）後合併上線、封存（2026-11-29） |
| 主1-建9 | session_01W8bP5JhLBiGz9XLmDEm9pd | 主1 | 建置：網站詢問表單與 AI 回覆接口 | claude/festive-gauss-41mzig-inquiry | 完成 05deb57a，主1 驗證後合併上線、封存（2026-11-29） |
| 主1-建10 | session_01W8bP5KsDHKQY3nUP4qxNc8 | 主1 | 建置：後台 Google 與 LINE 登入 | claude/festive-gauss-41mzig-oauth | 完成 0721b890，主1 驗證後合併上線、封存（2026-11-29） |
| 主1-建11 | session_01W8bP5HSadx3HJjrvuodFf8 | 主1 | 建置：自有流量（文章區＋第一方流量統計） | claude/festive-gauss-41mzig-owned-traffic | 完成 02847449，主1 驗證（130 測試、build、看文章頁）後合併上線、封存（2026-11-29） |
| 主1-建12 | session_01W8bP5JPj23wemtPW9VD2yL | 主1 | 建置：官網導流到 biz（aixmoment.github.io） | aixmoment/aixmoment.github.io: claude/link-biz | 完成，PR aixmoment/aixmoment.github.io#4 合併上線（40ef36d），封存（2026-11-29） |
| 主1-建13 | session_01W8bP5GePmZFPQzeu6jXYjR | 主1 | 建置：流量統計收尾（cookie、保留期、頻率上限） | claude/festive-gauss-41mzig-traffic-tail | 完成 6f960965，主1 驗證後合併上線、封存（2026-11-29） |
| 主1-審3 | session_01W8bP5HXiTKBkz7znpkgX4f | 主1 | 審視：團圓離第一個真實開團還缺什麼 | adamou0408/yuanxin: claude/review-tuan | 完成，報告合併（adamou0408/yuanxin#69），封存（2026-11-29） |
| 主1-建14 | session_01W8bP5JDwQMWW35yASfMMZD | 主1 | 建置：示範站導流（estate、parking、emo，只開 PR） | 各 repo claude/demo-links | 子工作階段做完 emo（adamou0408/emo#3）；estate、parking 它沒權限，由主1 直接做（adamou0408/estate#2、adamou0408/parking#3）。三個 PR 等決策單「合併政策」；封存（2026-11-29） |
| 主1-建15 | session_01W8bP5K5wipAQ4iBZugNqDD | 主1 → 主2 → 主3（側欄仍掛主1） | 建置：團圓可分享開團頁與累積資料（yuanxin，照 /goal 流程） | adamou0408/yuanxin: claude/tuan-share-and-data | 招募頁開放（yuanxin #82、#85）；本階段完成。2026-12-02 主3 依 Adam 收攏指示封存；PR #87 交主2-建4 接手（封存時系統標示有未推送的工作，內容不明） |
| 主1-建16 | session_01W8bP5K5aeMnw6RjWkctin2 | 主1 | 建置：官網給團購主與廠商的內容（aixmoment.github.io） | aixmoment/aixmoment.github.io: claude/tuan-content | 完成，aixmoment/aixmoment.github.io#7 合併上線（3 篇團購文章），封存（2026-11-29） |
| 主1-建17 | session_01W8bP5HJeAHPVHfu2B5xk1c | 主1 | 建置：地政「線上申辦前的文件檢查」文章草稿＋示範頁（biz，草稿不上線，合夥人審過才上） | claude/land-online-precheck | 完成，adamou0408/bdinfo#11 合併（a46b94c0），已封存；子工作階段在 main 的 sessions.md 誤記為「主1-建15」，下次合併時以本列為準 |
| 主1-建18 | session_01W8bP5HqrNhfvQKum7Fa8fC | 主1 | 建置：biz 共用詢問與流量入口（跨站 track／詢問、CORS 白名單） | claude/shared-intake | 完成，adamou0408/bdinfo#12 合併並部署（f6c7ac2），已封存 |
| 主1-建19 | session_01W8bP5JghjceBLyqfQWX8yM | 主1 | 建置：印鑑比對私鑰移出＋地政機關小額採購包（aixmoment/sealcompare） | aixmoment/sealcompare#4、#5 | 完成並合併，已封存；PR #1 合併時要處理 package_release 公鑰段衝突 |
| 主1-建20 | session_01W8bP5M9tA4Agg9YFyguLQE | 主1 | 建置：官網接上 biz 流量與詢問 | aixmoment/aixmoment.github.io#8 | 完成，/contact 改送 biz，已封存 |
| 主1-建21 | session_01W8bP5HwFK24d876dRNHYbA | 主1 | 建置：estate 接上 biz 流量 | adamou0408/estate | 子工作階段被安全檢查擋下（改隱私規則需 Adam 本人同意），已封存；Adam 在主1 同意後由主1 完成 adamou0408/estate#4（21af906） |
| 主1-建22 | session_01W8bP5L5GKHHC3S29ND1Z2X | 主1 | 建置：parking 接上 biz 流量（示範表單不改） | adamou0408/parking#5、#6 | 完成：流量接 biz；示範表單不寄信、導到 biz（utm_source=parking），已封存 |
| 主1-建23 | session_01W8bP5GNgxSLqeyVvMkVgex | 主1 | 建置：emo 接上 biz 流量（不送練習內容） | adamou0408/emo#5 | 完成並上線，只送路徑不含 query；biz 只存來源網域（已確認 traffic.ts referrerHost），已封存 |
| 主1-建24 | session_01W8bP5LGNZwKQGfDyhMKcAv | 主1 | 建置：biz 詢問表單精簡＋文章「不適合找我們」區塊（銷售心理學） | adamou0408/bdinfo#13 | 完成並部署（77438aa），已封存；起價定了要填 SMALL_JOB_BUDGET_TWD |
| 主2-建1 | session_01W8bP5KYuhk7iLvgTJ3gENY | 主2 | 建置：biz 本週文章（2026-11-30 週） | adamou0408/bdinfo#14 | 完成：「一個成品批號，多久查得到原料從哪來」上線（0a6167d），主2 驗證 200、無禁用詞，已封存（2026-11-30） |
| 主2-研1 | session_01W8bP5JD3qMhJhtDnryArBD | 主2 | 研究：團主公開抱怨（Dcard、PTT、Threads 等），驗證團圓外部連結團的拉力 | claude/festive-gauss-41mzig-host-pains | 完成 8a9bdc3d（44 則團主痛點），主2 讀過合併、封存（2026-11-30） |
| 主2-建2 | session_01W8bP5LvFNkJKWieD8vQrKN | 主2 | 建置：biz 公開起價（15 萬起含稅、3 萬以下不接） | adamou0408/bdinfo#15 | 起價上線（760666e）＋FAQ 補起價 #16（739de30），主2 驗證，已封存（2026-11-30） |
| 主2-建3 | session_01W8bP5KdCfeDm3dwY6UM4rh | 主2 | 建置：各 repo 的 CLAUDE.md 與 STATUS.md 加「待同步回 bdinfo」清單（不含 yuanxin、signoff） | 各 repo；交接 claude/festive-gauss-41mzig-sync-lists | 完成（docs/handoff/sync-lists.md）：13 repo 合併，emo#6 由主2 合併；vlm#4 未合併（vlm 規定全綠，smoke 在 main 自 11-29 起就紅），已封存（2026-11-30） |
| 主2-建4 | session_01W8bP5HwmpWPnXSQt4Un6rU | 主2 → 主3 → 主4（2026-12-04 已通知） | 建置：團圓團主服務，依顧問改為 S6 手工檢核範本 → S7 加團主 LINE 按鈕 → S5 成績單（等正式資料庫與第一團） | adamou0408/yuanxin: claude/host-services | 待命：#90（招募頁等拿掉示範橫幅）、#91、#92、#93（測試加速：CI 測試 987→552 秒，改程式 PR 約 21→11～13 分）12-02 已合併上線；#86 排 12-07 合併。其他缺口（外部連結團分潤說明）等訊號：q-tuan-prod-site、第一位真團主申請、合夥人或廠商需求 |
| 主2-顧1 | session_01W8bP5JbqnFnGfLWXhmEMqq | 主2 | 顧問：團主痛點對應的可達解法（獨立判斷，可推翻 S5–S7） | claude/festive-gauss-41mzig-advisor-host | 完成 2f6787a8（docs/advisor/2026-11-30-host-solutions.md），主2 讀過合併、封存（2026-11-30） |
| 主2-建5 | session_01W8bP5GjR9SBcoLNgVQC3VW | 主2 | 修理：vlm smoke 測試（11/29 起紅），修好後合併 vlm#4 待同步清單 | adamou0408/vlm#4、#5、#6 | 完成：ubuntu-latest 改指 26.04、Playwright 1.60 不支援，smoke.yml 固定 ubuntu-24.04；#4 合併，已封存（2026-11-30） |
| Adam 直開 | session_01W8bP5KsTuZzVEzdJHMQxk3 | — | 評估 flywheel 工具包（結論：bdinfo 不安裝；加「逾期照建議做」規則） | adamou0408/bdinfo: claude/youthful-keller-8e0qda | 完成（2026-12-02） |
| 主2-外1 | session_01W8bP5LdkvzTVvHqzj6nWf6 | 主2 | 外聯：團主一對一邀請準備（選人標準、10 位候選、客製草稿；不寄信，等 M2） | claude/festive-gauss-41mzig-host-invite | 完成 fd56b75f（docs/outreach/tuan/host-invite-2026-12.md：10 位候選、範本、流程），主2 合併、封存（2026-12-02）；寄信等 M2 |
| 主3 | session_01W8bP5Lns7ikWqpqeHHaEig | 主2（交接） | 主工作階段（接手主2，交接文件 docs/handoff/main-2.md） | claude/main-3 | 交接給主4（2026-12-04，context 約 60 萬，docs/handoff/main-3.md）；排程已轉主4，主4 封存主3（2026-12-04） |
| 主4 | session_01W8bP5GiVpyaVvFD9LQB374 | 主3（交接；Adam 在最上層自己開） | 主工作階段（接手主3，交接文件 docs/handoff/main-3.md） | claude/main-4 | 進行中（2026-12-04 開）。排程：每日 trig_012YZqkGPPnopvq8CJybH2kj、每 3 小時補讀 trig_01SG3MwAMNVQmytCU9DVoEtF、2027-01-05 地政試辦複查 trig_01VtQTg5TS9ANDVDmzGB4shA。跑在 Adam 電腦（bridge 環境），頁面 watch 回 no_address，靠補讀排程 |
| emo（Adam 直開） | session_01W8bP5JkrGsGXp9dzdYSiH3 | — | emo 產品本身（12-05 起商業模式交給主線，emo D-013） | adamou0408/emo | 進行中；12-05 交接商業模式給主4，已同步 D-009/010/012 |
| 其他（Adam 直開） | 詔雲待辦 session_01W8bP5HoSG9L7NUKeV4QS34、Render 部署與 Cloudflare DNS session_01W8bP5JyggZTjUd1sdnNXWk、社群帳號與推廣技巧 session_01W8bP5KKT5hvPrX8QktRBWu | — | biz 相關的單次工作 | — | 2026-12-02 主3 依 Adam 收攏指示封存 |
