# 線上資源清單

> 只記名稱、用途、狀態，**不記任何金鑰的值**。每次飛輪檢查都要更新。
> 這份是 Adam 所有產品的**唯一**資源表（2026-11-29 起，見 `docs/flywheel/new-project.md` 規則 4）。其他 repo 不另開清單。

## 網址與主機
| 資源 | 用途 | 位置 | 狀態 | 費用 |
|---|---|---|---|---|
| biz.aixmoment.com | 接案網站＋CRM | Render 新加坡（web `bizinfo` srv-dc5qrvs9v7es73bl49k0，Render 網址 bizinfo-j3z8.onrender.com；PostgreSQL `bizinfo-db`） | ✅ 上線 2026-11-29（health 正常）；自動部署來源是 **main** | starter 方案，第一次同步時在 Render 畫面確認 |
| DNS `biz` CNAME | 指向 bizinfo-j3z8.onrender.com | Cloudflare（DNS only） | ✅ 2026-11-29，Render 已驗證 | 免費 |
| aixmoment.com | 主站（創作者） | Cloudflare Pages，repo aixmoment/aixmoment.github.io | ✅ 上線 | 免費 |
| 示範站 | parking、estate、tuan、emo | Cloudflare Pages／Render | ✅ 2026-11-29 皆回 200（tuan 在 Render 免費方案，會休眠） | 免費 |
| demo.aixmoment.com | 印鑑比對線上示範 | Fly.io（sealcompare fly.toml） | ❌ 2026-11-29 網址解析不到 | — |
| landflow.aixmoment.com | 詔代書示範 | Cloudflare → 來源主機 | ❌ 2026-11-29 回 530（連不到來源） | — |

## 外部資料來源（正式主機要能連到）
| 主機 | 用途 | 授權 | 備註 |
|---|---|---|---|
| data.gcis.nat.gov.tw | 經濟部商工登記 API（公司名單） | 政府資料開放授權 | 免金鑰 |
| opdadm.moi.gov.tw | 內政部地政司「地政士開業資料」CSV（data.gov.tw 資料集 25111） | 政府資料開放授權第 1 版 | 免金鑰，約每季更新；全國約 9,700 間事務所 |

## 帳號與金鑰（只記名稱）
| 名稱 | 放在哪裡 | 狀態 | 備註 |
|---|---|---|---|
| ADMIN_INITIAL_PASSWORD | Render 環境變數 | ✅ 已刪除 | |
| ENCRYPTION_KEY | Render 自動產生 | ✅ Adam 已備份 | |
| INTAKE_API_TOKEN | Render 自動產生（render.yaml `generateValue`）；AI 端存在雲端環境的憑證（主機 biz.aixmoment.com） | ☐ 等部署後交給 AI（OWNER-TODO M1） | 網站詢問接口 `GET /api/inquiries`；外洩就到 Render 重新產生並更新 AI 憑證 |
| ANTHROPIC_API_KEY | Render 環境變數 | ☐ | 要設每月花費上限 |
| GA4／Clarity／Cal.com ID | Render 環境變數 | ☐ | 公開 ID |
| LINE_CHANNEL_SECRET／ACCESS_TOKEN | Render 環境變數 | ☐ | 做 LINE 串接時 |
| Meta App | Meta 開發者平台 | ☐ | 審核要數週 |

## 定期檢查
- 每次飛輪檢查：`https://biz.aixmoment.com/api/health`（上線後）。
- 每月一次：Render 和 Anthropic 帳單、金鑰是否需要輪替、示範站是否還活著。
- 工作階段：做完的子工作階段要封存（`archive_session`），並在 `sessions.md` 標記。
