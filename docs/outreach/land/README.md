# 地政／代書線：合夥人資料包

地政線由 Adam 的合夥人主導銷售（透過人脈或公會介紹）。這個資料夾是 AI 準備給合夥人的資料；**AI 只提供資訊，不主動聯絡任何人**。名單範圍目前限六都。

| 檔案 | 內容 | 怎麼用 |
|---|---|---|
| [product-onepager.md](product-onepager.md) | 四個產品各一段：解決什麼問題、現況、部署方式 | 印出來或轉成 PDF 帶去拜訪 |
| [targeting.md](targeting.md) | 六都數量、第一批怎麼挑、哪個產品先談 | 合夥人自己挑名單時參考 |
| [privacy-notice.md](privacy-notice.md) | 個資告知短文（個資法第 9 條） | 第一次接觸時附在資料最後 |
| [online-precheck-draft.md](online-precheck-draft.md) | 文章審閱稿：線上申辦前的文件核對（網站草稿，未上線）＋示範頁連結 | Adam 轉給合夥人看，回饋後再決定是否上線 |
| 名單 CSV | 六都地政士事務所 | 用下面的指令產生，**不放在 git 裡** |

## 產生名單 CSV
名單含事務所名稱（很多就是地政士本人的姓名）和地址，屬於個人資料，所以**不進 git**，每次要用時重新產生。

```bash
npm install                 # 第一次才需要
npm run export:land-leads   # 不到一分鐘
```

- 輸出：`out/land-leads-六都-YYYYMMDD.csv`（`out/` 已在 `.gitignore`）。Excel 直接開，不會亂碼。
- 只要某幾個市：`LAND_LEADS_CITIES=臺中市,臺南市 npm run export:land-leads`
- 指定輸出位置：`npm run export:land-leads -- /tmp/land.csv`
- 欄位：縣市、事務所名稱、地址、所屬公會、是否聯合事務所、是否含人名標記。
- **不匯出**：地政士姓名欄、執照字號、執照日期、傳真。
- 資料來源：內政部地政司「地政士開業資料」（[data.gov.tw 資料集 25111](https://data.gov.tw/dataset/25111)，政府資料開放授權條款第 1 版）。來源大約每月或每季更新，用之前重跑一次。
- 程式：`scripts/export-land-leads.ts`、`src/services/land-leads-export.ts`；下載與轉換沿用 `src/services/land-agent-source.ts`。

## 把 CSV 交給合夥人
用私訊或雲端硬碟的「限定特定人」分享，不要貼在群組或公開連結。合夥人用完、或對方要求刪除時，從名單裡刪掉（流程見 [privacy-notice.md](privacy-notice.md) 文末）。

## 寫作規則
這些文件會給外部的人看：不寫客戶、機關、合作夥伴、競品的名稱，不寫成交金額，沒有來源的數字寫 `{{待補}}`。

## 合夥人拜訪時順便問的 3 題（繼承系統表，Adam 2026-11-29 決定先暫停開發）
1. 事務所一年大約辦幾件繼承案？其中有代位、再轉繼承或拋棄的複雜案大概幾件？
2. 現在繼承系統表怎麼畫、怎麼算應繼分？花多少時間？出錯過嗎？
3. 如果有工具輸入戶籍資料就產生系統表和應繼分，願意按案付費嗎？大概多少錢合理？
問到的答案告訴 Adam，有需求再開發。
