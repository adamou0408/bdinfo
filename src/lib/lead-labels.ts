// 後台畫面共用的中文標籤（單一來源）。

export const STAGE_LABELS: Record<string, string> = {
  discovered: "發現",
  contacted: "已接觸",
  communicating: "溝通中",
  proposed: "已提案",
  closed_won: "成交",
  closed_lost: "未成交",
};

export const STAGE_COLORS: Record<string, string> = {
  discovered: "bg-gray-100 text-gray-700",
  contacted: "bg-blue-100 text-blue-700",
  communicating: "bg-yellow-100 text-yellow-700",
  proposed: "bg-purple-100 text-purple-700",
  closed_won: "bg-green-100 text-green-700",
  closed_lost: "bg-red-100 text-red-700",
};

export const INTERACTION_LABELS: Record<string, string> = {
  call: "電話",
  meeting: "拜訪／會議",
  message: "訊息／信件",
  proposal: "提案",
  note: "備註",
  social_engagement: "社群互動",
};

export const SOURCE_LABELS: Record<string, string> = {
  moi_land_agent: "地政士開業資料",
  gov_business: "商工登記",
  gov_tender: "招標（範例）",
  news: "新聞（範例）",
};
