# 新專案（repo）接進飛輪的規則

> 適用於 Adam 的新產品或接案專案。照做，主工作階段就能用同一套飛輪、待辦、資源表、審視管理它。圖解見 `docs/flywheel/operating-model.html` 第六節。

## 生命週期
想法 → 五步驟判斷 → 登記 → 開 repo → 子工作階段開發 → 可示範 → 上線 → 每週審視輪到它 →（有收入／停用）

## 九條規則
1. **先登記，再開 repo**：在 `docs/portfolio-overview.md` 加一列（產品線、給誰用、能不能公開、怎麼賺錢）。沒登記的專案飛輪不管。
2. **repo 預設私有**：公開要 Adam 用選擇題同意。
3. **根目錄放 CLAUDE.md**：用下面的範本。
4. **待辦與資源只有一份**：Adam 的待辦寫在 bdinfo `docs/OWNER-TODO.md`；網址、金鑰名稱、費用寫在 bdinfo `docs/flywheel/resources.md`。各 repo 不另開清單。
5. **開發只走子工作階段**：由主工作階段 `create_session` 開出，分支 `claude/<主題>`，完成寫 `docs/handoff/<主題>.md` 並 `send_message` 回報父工作階段；登記在 `docs/flywheel/sessions.md`。
6. **合併規則**：AI 照該 repo 的驗證規則跑完後可自行合併（Adam 2026-11-29 決策單）。
10. **接續**：每個 repo 放 `docs/STATUS.md`（目前狀態與下一步），CLAUDE.md 寫「接手先讀 docs/STATUS.md」；每次做完都更新它，讓 Adam 在任何 repo 開的 AI 都能接續。
7. **機密**：`.env` 不進版控（`.gitignore`）；金鑰只放部署主機或安全表單；示範資料虛構；不寫客戶、機關、競品、Adam 任職公司名稱。
8. **可被檢查**：上線的服務要有健康檢查網址（回傳版本），登記在資源表。**離線安裝的產品**（例如印鑑比對）沒有網址，改在資源表的「離線交付」記每次交付與到期日。
9. **結束要明確**：停用時關站、資源表標停用、撤銷金鑰、封存 repo，作品總覽改狀態。

## CLAUDE.md 範本
```markdown
# <產品名>

- 這是什麼：<一句話，給誰用>
- 產品線：<見 bdinfo docs/portfolio-overview.md>
- 負責人：Adam（對外只寫 Adam、詔雲科技 / aixmoment）。回覆用繁體中文。
- 飛輪：本 repo 由 bdinfo 的主工作階段管理（adamou0408/bdinfo docs/flywheel/GOAL.md）。
  - Adam 要做的事寫在 bdinfo docs/OWNER-TODO.md，不在本 repo 另開清單。
  - 網址、金鑰名稱、費用登記在 bdinfo docs/flywheel/resources.md。
  - 完成工作寫 docs/handoff/<主題>.md，並回報開出你的主工作階段。
- 合併：AI 驗證後可自行合併。
- 接手先讀 docs/STATUS.md，做完更新它。
- Adam 只開本 repo 時做的決定：記進本 repo 的 open-questions 或 decisions，並在 STATUS.md 的「待同步回 bdinfo」清單加一行；Adam 的新待辦也先寫那裡，由 bdinfo 主工作階段同步。
- 驗證指令：<型別檢查>、<測試>、<建置>；改畫面要實際跑起來截 390 與 1280 寬的圖。
- 部署：<位置>，健康檢查 <網址>
- 機密：.env 不進版控；示範資料一律虛構；不寫客戶、機關、競品、Adam 任職公司名稱。
- 文案：不捏造客戶與數字；禁用誇大詞（賦能、打造、解鎖、顛覆、助力、引爆、神器、躺賺…）。
```

## 已接上的 repo（2026-11-29，CLAUDE.md 已加「飛輪銜接」段落並合併）
sealcompare（離線安裝）、landflow、vlm、pplrelation、parking、estate、yuanxin、aixmoment.github.io、emo、amber-stash、hule、book、reqagent、signoff-platform、text2data。

未接上：data-nexus、mrpps（與正職相關）、investment-research（自用）、stockmoment（停擺）、aaagent、bookbook（範本與示範）。

## 預設私有的例外
- `adamou0408/flywheel`（開發流程工具包）：Adam 2026-12-02 決定維持公開。
