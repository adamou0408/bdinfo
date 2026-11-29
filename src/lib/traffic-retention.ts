// page_views 的保留期限。隱私頁（/privacy#traffic）與每日清除（src/services/traffic.ts purgeTraffic）共用。
// 放在獨立檔案，讓隱私頁不必載入 prisma。
export const PAGE_VIEW_RETENTION_MONTHS = 13;
