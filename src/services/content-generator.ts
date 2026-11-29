// Spec: specs/market-development-tool/spec.md — US-MD-002
// Task: specs/market-development-tool/tasks.md — Task 6

import Anthropic from "@anthropic-ai/sdk";

interface GenerateContentInput {
  contentType: string;
  targetIndustry: string;
  topic: string;
  tone: string;
}

interface GeneratedContent {
  title: string;
  body: string;
  /** Copy-quality issues found by lintCopy(); shown to the reviewer before approval. */
  warnings?: string[];
}

/** Hype words that make B2B copy read as an ad rather than an expert's note. */
export const BANNED_WORDS = [
  "賦能", "打造", "解鎖", "顛覆", "助力", "引爆", "神器", "躺賺", "乾貨", "破圈",
  "私域", "閉環", "賽道", "被動收入", "限時", "不好意思打擾", "冒昧", "充滿熱情",
];

export function lintCopy(text: string): string[] {
  const warnings: string[] = [];
  const hits = BANNED_WORDS.filter((w) => text.includes(w));
  if (hits.length) warnings.push(`含浮誇用語：${hits.join("、")}`);
  const emoji = text.match(new RegExp("\\p{Extended_Pictographic}", "gu")) ?? [];
  if (emoji.length > 1) warnings.push(`emoji 過多（${emoji.length} 個，建議 ≤1）`);
  const hashtags = text.match(/#[^\s#]+/g) ?? [];
  if (hashtags.length > 5) warnings.push(`hashtag 過多（${hashtags.length} 個，建議 ≤5）`);
  if (/\d+(\.\d+)?\s*%/.test(text) && !text.includes("{{待補}}"))
    warnings.push("含百分比數字：請確認有真實來源，否則改成 {{待補}}");
  return warnings;
}

const SYSTEM_PROMPT = `你是台灣 B2B 顧問的社群文案撰寫者。顧問 Adam（詔雲科技）替傳統產業（製造、食品加工、物流、營建、農業）做系統升級與 AI 導入。
讀者是中小企業老闆或廠長：務實、忙、對「數位轉型」口號免疫。

寫作規則：
- 全程繁體中文（台灣用語）。第一行是標題，空一行後是正文。不要 Markdown 標記。
- 正文 150–300 字。首句寫讀者的處境或一個具體現場事實（例如：月底對帳、紙本工單、師傅退休帶走經驗），不要問候、不要自我介紹。
- 結構固定：這件事為什麼跟你有關 → 我們通常怎麼做（具體到步驟或工具）→ 一個動作。
- 結尾只有一個行動呼籲（例如：留言「盤點」、約 30 分鐘視訊）。
- 要有一句承認限制的話（例如：不是每家工廠都需要上系統，先盤點再說）。
- 絕不捏造客戶名稱、數據、成效。需要數字但沒有來源時寫 {{待補}}。
- 用老闆的語言（成本、人力、交期、出錯率），不用工程術語。
- 禁用詞：賦能、打造、解鎖、顛覆、助力、引爆、神器、躺賺、乾貨、破圈、私域、閉環、賽道、限時。emoji 最多 1 個，hashtag 最多 3 個。`;

interface ContentTemplate {
  contentType: string;
  label: string;
  description: string;
  promptHint: string;
}

export class ContentGeneratorService {
  private client: Anthropic | null = null;

  constructor() {
    if (process.env.ANTHROPIC_API_KEY) {
      this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    }
  }

  async generateContent(input: GenerateContentInput): Promise<GeneratedContent> {
    const { contentType, targetIndustry, topic, tone } = input;

    if (!this.client) {
      return {
        title: `[範本] ${topic}`,
        body: `這是一篇關於「${topic}」的${contentType}範本內容，目標產業：${targetIndustry}。請設定 ANTHROPIC_API_KEY 以啟用 AI 內容產生功能。`,
      };
    }

    const response = await this.client.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
      max_tokens: 4000,
      // Short social copy: low effort keeps cost down without hurting quality.
      output_config: { effort: "low" },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            `貼文類型：${contentType}`,
            `目標產業：${targetIndustry}`,
            `主題：${topic}`,
            `語氣：${tone}`,
          ].join("\n"),
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      throw new Error("AI 拒絕產生此主題的內容，請調整主題後再試");
    }

    const text = response.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    const lines = text.split("\n");
    const title = lines[0].replace(/^#+\s*/, "").trim();
    const body = lines.slice(1).join("\n").trim();
    return { title, body, warnings: lintCopy(`${title}\n${body}`) };
  }

  getContentTemplates(): ContentTemplate[] {
    return [
      {
        contentType: "case_study",
        label: "案例分享",
        description: "分享客戶成功導入數位工具的實際案例",
        promptHint: "請描述客戶的產業背景、面臨的挑戰、採用的解決方案及成效",
      },
      {
        contentType: "industry_insight",
        label: "產業洞察",
        description: "分析傳統產業的數位轉型趨勢與機會",
        promptHint: "請聚焦特定產業的痛點與數位化機會",
      },
      {
        contentType: "tech_guide",
        label: "技術科普",
        description: "以淺顯易懂的方式介紹技術概念",
        promptHint: "請用生活化的比喻來解釋技術概念，避免過多專業術語",
      },
      {
        contentType: "success_story",
        label: "成功故事",
        description: "描述數位轉型帶來的具體成果與改變",
        promptHint: "請強調具體數據與前後對比",
      },
    ];
  }
}

const contentGeneratorService = new ContentGeneratorService();
export default contentGeneratorService;
