// Spec: specs/market-development-tool/contracts.md — Data Models
// Task: specs/market-development-tool/tasks.md — Task 2

import { z } from "zod";

export const leadQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  industry: z.string().optional(),
  city: z.string().optional(),
  pipeline_stage: z.string().optional(),
  search: z.string().optional(),
  sort_by: z.enum(["created_at", "last_interaction_at"]).default("created_at"),
});

export const leadUpdateSchema = z.object({
  pipeline_stage: z
    .enum(["discovered", "contacted", "communicating", "proposed", "closed_won", "closed_lost"])
    .optional(),
  tags: z.array(z.string()).optional(),
  companyName: z.string().optional(),
  industry: z.string().optional(),
  scale: z.string().optional(),
});

export const interactionCreateSchema = z.object({
  type: z.enum(["note", "message", "meeting", "proposal", "call", "social_engagement"]),
  channel: z.string().optional(),
  summary: z.string().optional(),
  result: z.string().optional(),
});

export const contentGenerateSchema = z.object({
  content_type: z.enum(["case_study", "industry_insight", "tech_guide", "success_story"]),
  target_industry: z.string().default("傳統產業"),
  topic: z.string(),
  tone: z.string().default("專業但易懂"),
});

export const contentUpdateSchema = z.object({
  title: z.string().optional(),
  body: z.string().optional(),
  status: z.enum(["draft", "pending_review", "approved", "published", "archived"]).optional(),
  scheduled_at: z.string().datetime().optional(),
  platform: z.string().optional(),
});

export const portfolioCaseSchema = z.object({
  title: z.string().min(1),
  clientIndustry: z.string().optional(),
  problemDescription: z.string().optional(),
  solutionDescription: z.string().optional(),
  results: z.string().optional(),
  testimonial: z.string().optional(),
  isPublic: z.boolean().default(true),
  displayOrder: z.number().default(0),
});

export const dataDeletionSchema = z.object({
  email: z.string().email(),
  verification_code: z.string().min(6).max(6),
});

// 網站詢問表單：3 個必填（稱呼、email、想解決的事）＋選填公司。website 是給機器人填的陷阱欄位。
// 網站詢問（biz 表單與其他網站跨站送）。
// 必填：name、email 或 phone（擇一）、message。industry、company 選填（biz 表單在畫面上要求填行業）。
// 向下相容：舊格式 { name, email, company, message } 照收；新表單可以只送一個 contact 欄位，
// 由 normalizeInquiryBody 依有沒有 @ 分到 email 或 phone。
const isEmail = (v: string) => z.email().safeParse(v).success;
/** 電話：只允許數字、空白、+-()#，至少 8 碼數字（含市話區碼）。 */
export const isPhone = (v: string) => /^[0-9+()\-\s#]{8,30}$/.test(v) && v.replace(/\D/g, "").length >= 8;

export const inquirySubmitSchema = z
  .object({
    name: z.string().trim().min(1, "請填寫稱呼").max(50, "稱呼最多 50 字"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(200)
      .refine((v) => v === "" || isEmail(v), "email 格式不正確")
      .optional()
      .default(""),
    phone: z
      .string()
      .trim()
      .max(30, "電話最多 30 字")
      .refine((v) => v === "" || isPhone(v), "電話格式不正確（例如 0912-345-678 或 02-1234-5678）")
      .optional()
      .default(""),
    company: z.string().trim().max(100, "公司名稱最多 100 字").optional().default(""),
    industry: z.string().trim().max(50, "行業最多 50 字").optional().default(""),
    message: z.string().trim().min(2, "請用一句話寫想解決的事").max(2000, "最多 2000 字"),
    website: z.string().optional().default(""),
    // 來源歸因（page-view.tsx 的 sessionStorage）；格式不對就整段丟掉，不擋送出。
    attribution: z
      .object({
        landingPath: z.string().max(300).optional(),
        referrer: z.string().max(500).optional(),
        utmSource: z.string().max(100).optional(),
        utmCampaign: z.string().max(100).optional(),
        noteSlug: z.string().max(100).optional(),
      })
      .optional()
      .catch(undefined),
  })
  .superRefine((v, ctx) => {
    if (!v.email && !v.phone) ctx.addIssue({ code: "custom", path: ["email"], message: "請留 email 或電話其中一個" });
  });

/** 新表單的 contact 欄位 → email 或 phone（已有 email／phone 就不動）。回傳新物件與是否用了 contact。 */
export function normalizeInquiryBody(body: unknown): { body: Record<string, unknown>; usedContact: boolean } {
  const b = body && typeof body === "object" && !Array.isArray(body) ? { ...(body as Record<string, unknown>) } : {};
  const contact = typeof b.contact === "string" ? b.contact.trim() : "";
  delete b.contact;
  if (!contact) return { body: b, usedContact: false };
  const hasEmail = typeof b.email === "string" && b.email.trim() !== "";
  const hasPhone = typeof b.phone === "string" && b.phone.trim() !== "";
  if (!hasEmail && !hasPhone) {
    if (contact.includes("@")) b.email = contact;
    else b.phone = contact;
  }
  return { body: b, usedContact: true };
}

export type InquirySubmit = z.infer<typeof inquirySubmitSchema>;

// AI 處理完一筆詢問後回報：記一筆互動。
export const inquiryHandledSchema = z.object({
  summary: z.string().trim().min(1).max(4000),
  type: z.enum(["note", "message", "meeting", "proposal", "call", "social_engagement"]).default("message"),
  channel: z.string().trim().max(50).default("email"),
  result: z.string().trim().max(1000).optional(),
});
