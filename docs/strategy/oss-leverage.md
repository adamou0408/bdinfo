# 站在開源專案的肩膀上（2026-11-29，AI 查證，授權皆讀原始 LICENSE 檔）

> 「能否代管收費」是依授權條文的解讀，不是法律意見。完整查證紀錄見本次子代理回報（摘要如下）。

## 結論與決定（AI 自行決定的小事；新產品線要上決策單）
| 項目 | 決定 | 理由 |
|---|---|---|
| 自家營運用 Anthropic 官方 sales、marketing 外掛（Apache-2.0，本環境已裝：seo-audit、content-creation、draft-outreach、lead-triage 等） | **現在用** | 不用自己寫流程；每日飛輪的文章、SEO、詢問分級改用它們 |
| 社群多平台發文：Postiz（AGPL，支援 FB、IG、Threads） | **Meta App 下來後先試雲端版**（US$29/月起）或內部自架 | 自架只供自己用，不涉及對外提供，AGPL 沒問題 |
| 繁中 OCR：PaddleOCR PP-OCRv5（Apache-2.0）、Docling（MIT） | **等地政線有訊號**再拿 vlm 的樣本實測 | 官方只寫支援繁中，地政掃描檔的準確率查無資料 |
| 分潤：Refferq（MIT） | 只參考資料模型 | 團圓的拆帳規則只寫在 pricing.ts，不換 |
| 已做好的（biz CRM、第一方計數 t.js） | 不換 | 換掉的成本比留著高 |

## 拿開源專案做在地化服務（新產品線，依顧問建議 90 天內不開）
| 專案 | 授權 | 能否代管收費 | 台灣缺口 | 一人維運 | 判斷 |
|---|---|---|---|---|---|
| Chatwoot | MIT＋EE | 可 | 已支援 LINE；繁中介面待查 | 中 | 可當接案附加服務，有客戶要求再做 |
| Cal.diy（Cal.com 社群版） | MIT | 可（無 EE 功能） | LINE 通知 | 輕 | 同上 |
| Umami | MIT | 可 | 無 | 輕 | 同上 |
| ERPNext | GPLv3 | 可 | 發票、綠界、繁中會計 | 重 | 等訊號 |
| Twenty | AGPL＋商業 | 可，修改要公開原始碼 | LINE、繁中 | 中 | 等訊號 |
| Medusa | MIT | 可 | 綠界、發票、物流 | 中 | 等訊號 |
| Paperless-ngx | GPLv3 | 可 | 繁中 OCR 品質 | 輕 | 等訊號 |
| Odoo CE | LGPLv3 | 可 | 官方已有綠界電子發票模組，台灣 19 家夥伴 | 重 | 不做 |
| n8n | Sustainable Use License | **不可轉售或代管給客戶** | — | — | 不做 |
| Plausible CE | AGPLv3 | 官方未載明 | — | — | 不做 |
| EspoCRM、Saleor | AGPL／BSD | 可 | — | 中／重 | 不做 |

## 來源
- 各專案 GitHub LICENSE 檔、官方定價頁（2026-11-29 查閱）；n8n 授權 FAQ：docs.n8n.io/n8n-community-license/community-license/license-faq；Odoo 台灣在地化：odoo.com/documentation/19.0/applications/finance/fiscal_localizations/taiwan.html；Claude Code 外掛：code.claude.com/docs/en/plugins。
