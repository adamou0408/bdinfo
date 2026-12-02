// 網站詢問：表單送出 → 寫進 CRM（建立或併入名單＋一筆互動＋一筆詢問紀錄）。
// AI 每天用 GET /api/inquiries?status=new 拉新詢問、回信後用 POST /api/inquiries/[id]/handled 結案。
// 交接說明：docs/handoff/inquiry.md
//
// 頻率上限的取捨：記在資料庫（inquiries.ip_hash＋created_at），不放記憶體。
// 好處是重啟、部署或多開一台都不會歸零；代價是每次送出多一次 count 查詢，
// 以這個網站的量（一天個位數）可以忽略。IP 只存 HMAC，不存原始值。

import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { decryptContactInfo, encryptContactInfo, lookupHash } from "@/lib/encryption";
import { leadExpiryDate } from "@/lib/lead-rules";
import { inquirySubmitSchema, normalizeInquiryBody, type InquirySubmit } from "@/lib/validations";
import { cleanPath, cleanUtm, referrerHost } from "@/services/traffic";
import { PRIMARY_SITE } from "@/lib/sites";

export const INQUIRY_SOURCE = "網站詢問";
export const INQUIRY_TAG = "source:網站詢問";
/** 同一個 IP 每小時最多送幾次。 */
export const INQUIRY_HOURLY_LIMIT = 5;

export interface InquiryPayload {
  name: string;
  /** 2026-11-29 起 email 與電話擇一；舊資料一定有 email。 */
  email?: string;
  phone?: string;
  company?: string;
  industry?: string;
  message: string;
}

const CONTACT_ERROR = "請填有效的 email 或電話（例如 name@example.com 或 0912-345-678）";

export const emailTag = (email: string) => `emailh:${lookupHash(email.trim().toLowerCase())}`;
/** 電話只比對數字（09xx-xxx-xxx 與 09xxxxxxxx 視為同一支）。 */
export const phoneTag = (phone: string) => `phoneh:${lookupHash(phone.replace(/\D/g, ""))}`;

/** 最小的資料庫介面，讓送出邏輯不接資料庫也能測。 */
export interface InquiryStore {
  countRecentByIp(ipHash: string, since: Date): Promise<number>;
  /** 建立或併入名單，記一筆互動和一筆詢問。回傳詢問 id 與是否併入既有名單。 */
  save(input: InquirySubmit, ipHash: string | null, now: Date, sourceSite?: string): Promise<{ inquiryId: string; leadId: string; merged: boolean }>;
}

export type SubmitOutcome =
  | { ok: true; status: 201; inquiryId: string | null }
  | { ok: false; status: 400; errors: Record<string, string> }
  | { ok: false; status: 429; error: string };

export async function submitInquiry(
  body: unknown,
  ip: string | null,
  store: InquiryStore = prismaInquiryStore,
  now: Date = new Date(),
  /** 從哪個網站送來（已由路由用 Origin／白名單決定）。 */
  sourceSite: string = PRIMARY_SITE,
): Promise<SubmitOutcome> {
  // 陷阱欄位（畫面上看不到）有值 = 機器人。回成功但不寫入，讓它不會換方式重試。
  const website = (body as { website?: unknown } | null)?.website;
  if (typeof website === "string" && website.trim() !== "") return { ok: true, status: 201, inquiryId: null };

  // 新表單只送一個 contact 欄位；錯誤也回在 contact 上，舊格式（email／phone）照原欄位回。
  const { body: normalized, usedContact } = normalizeInquiryBody(body);
  const parsed = inquirySubmitSchema.safeParse(normalized);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      let key = String(issue.path[0] ?? "form");
      if (usedContact && (key === "email" || key === "phone")) key = "contact";
      if (key === "website") continue;
      errors[key] ??= key === "contact" ? CONTACT_ERROR : issue.message;
    }
    if (Object.keys(errors).length > 0) return { ok: false, status: 400, errors };
  }
  const input = parsed.success ? parsed.data : null;

  if (!input) return { ok: true, status: 201, inquiryId: null };

  const ipHash = ip ? lookupHash(`ip:${ip}`) : null;
  if (ipHash) {
    const since = new Date(now.getTime() - 60 * 60 * 1000);
    const recent = await store.countRecentByIp(ipHash, since);
    if (recent >= INQUIRY_HOURLY_LIMIT) {
      return { ok: false, status: 429, error: "送出次數太多，請一小時後再試，或直接寄信給我們。" };
    }
  }

  const saved = await store.save(input, ipHash, now, sourceSite);
  return { ok: true, status: 201, inquiryId: saved.inquiryId };
}

/** 表單帶來的來源歸因 → 清理成可以存的欄位（只留網域、路徑和 utm）。 */
export function inquiryAttribution(a: InquirySubmit["attribution"], sourceSite: string = PRIMARY_SITE) {
  const slug = a?.noteSlug && /^[a-z0-9-]{1,80}$/.test(a.noteSlug) ? a.noteSlug : null;
  return {
    landingPath: a ? cleanPath(a.landingPath) : null,
    referrerHost: a ? (sourceSite === PRIMARY_SITE ? referrerHost(a.referrer) : referrerHost(a.referrer, sourceSite)) : null,
    utmSource: a ? cleanUtm(a.utmSource) : null,
    utmCampaign: a ? cleanUtm(a.utmCampaign) : null,
    noteSlug: slug,
  };
}

/** 從反向代理（Render）的標頭取第一個 IP。 */
export function clientIp(headers: { get(name: string): string | null }): string | null {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim() || null;
  return headers.get("x-real-ip");
}

export const prismaInquiryStore: InquiryStore = {
  async countRecentByIp(ipHash, since) {
    return prisma.inquiry.count({ where: { ipHash, createdAt: { gte: since } } });
  },

  async save(input, ipHash, now, sourceSite = PRIMARY_SITE) {
    const tags = [input.email ? emailTag(input.email) : null, input.phone ? phoneTag(input.phone) : null].filter(
      (t): t is string => t !== null,
    );
    const payload: InquiryPayload = {
      name: input.name,
      ...(input.email ? { email: input.email } : {}),
      ...(input.phone ? { phone: input.phone } : {}),
      ...(input.company ? { company: input.company } : {}),
      ...(input.industry ? { industry: input.industry } : {}),
      message: input.message,
    };
    const newContact: Record<string, unknown> = {
      ...(input.email ? { email: input.email } : {}),
      ...(input.phone ? { phone: input.phone } : {}),
      contactName: input.name,
    };

    return prisma.$transaction(async (tx) => {
      // 先用 email、再用電話找；沒有再用公司名稱完全相同找（例如已從商工登記匯入的公司）。
      let lead = null;
      for (const tag of tags) {
        lead = await tx.lead.findFirst({ where: { tags: { has: tag } } });
        if (lead) break;
      }
      if (!lead && input.company) {
        lead = await tx.lead.findFirst({ where: { companyName: input.company } });
      }

      const merged = Boolean(lead);
      if (lead) {
        let contact: Record<string, unknown> = {};
        if (lead.contactInfo) {
          try {
            contact = decryptContactInfo(lead.contactInfo);
          } catch {
            contact = {};
          }
        }
        // 只補空的欄位，不覆蓋既有資料。
        for (const [k, v] of Object.entries(newContact)) contact[k] ??= v;
        lead = await tx.lead.update({
          where: { id: lead.id },
          data: {
            contactInfo: encryptContactInfo(contact),
            ...(!lead.industry && input.industry ? { industry: input.industry } : {}),
            tags: Array.from(new Set([...lead.tags, ...tags, INQUIRY_TAG])),
            lastInteractionAt: now,
            expiresAt: leadExpiryDate(now),
          },
        });
      } else {
        lead = await tx.lead.create({
          data: {
            companyName: input.company || `${input.name}（個人）`,
            source: INQUIRY_SOURCE,
            ...(input.industry ? { industry: input.industry } : {}),
            contactInfo: encryptContactInfo(newContact),
            tags: [...tags, INQUIRY_TAG],
            // 對方主動留下聯絡方式，等於已經告知過蒐集目的（表單下方的個資說明）。
            privacyNoticeSent: true,
            lastInteractionAt: now,
            expiresAt: leadExpiryDate(now),
          },
        });
      }

      const inquiry = await tx.inquiry.create({
        data: {
          leadId: lead.id,
          payload: encryptContactInfo(payload as unknown as Record<string, unknown>),
          ipHash,
          sourceSite,
          ...inquiryAttribution(input.attribution, sourceSite),
        },
      });
      await tx.interaction.create({
        data: {
          leadId: lead.id,
          type: "message",
          channel: "網站表單",
          summary: sourceSite === PRIMARY_SITE ? `網站詢問：${input.message}` : `網站詢問（${sourceSite}）：${input.message}`,
          metadata: { inquiryId: inquiry.id, sourceSite } as Prisma.InputJsonValue,
        },
      });
      return { inquiryId: inquiry.id, leadId: lead.id, merged };
    });
  },
};

// ── 給 AI 的接口 ─────────────────────────────────────────────

export interface InquiryView {
  id: string;
  status: string;
  createdAt: Date;
  handledAt: Date | null;
  /** 從哪個網站送來，例如 biz.aixmoment.com、tuan.aixmoment.com。 */
  sourceSite: string;
  lead: { id: string; companyName: string; pipelineStage: string; source: string };
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  industry: string | null;
  message: string | null;
}

export async function listInquiries(
  status: "new" | "handled" | "all" = "new",
  limit = 50,
  sourceSite?: string,
): Promise<InquiryView[]> {
  const rows = await prisma.inquiry.findMany({
    where: { ...(status === "all" ? {} : { status }), ...(sourceSite ? { sourceSite } : {}) },
    orderBy: { createdAt: "asc" },
    take: limit,
    include: { lead: { select: { id: true, companyName: true, pipelineStage: true, source: true } } },
  });
  return rows.map((r) => {
    let p: Partial<InquiryPayload> = {};
    try {
      p = decryptContactInfo(r.payload) as Partial<InquiryPayload>;
    } catch {
      p = {};
    }
    return {
      id: r.id,
      status: r.status,
      createdAt: r.createdAt,
      handledAt: r.handledAt,
      sourceSite: r.sourceSite ?? PRIMARY_SITE,
      lead: r.lead,
      name: p.name ?? null,
      email: p.email ?? null,
      phone: p.phone ?? null,
      company: p.company ?? null,
      industry: p.industry ?? null,
      message: p.message ?? null,
    };
  });
}

export type HandleOutcome =
  | { ok: true; interactionId: string }
  | { ok: false; status: 404 | 409; error: string };

export async function markInquiryHandled(
  id: string,
  input: { summary: string; type: "note" | "message" | "meeting" | "proposal" | "call" | "social_engagement"; channel: string; result?: string },
  now: Date = new Date(),
): Promise<HandleOutcome> {
  return prisma.$transaction(async (tx) => {
    const inquiry = await tx.inquiry.findUnique({ where: { id } });
    if (!inquiry) return { ok: false as const, status: 404 as const, error: "Inquiry not found" };
    // 只有 new → handled 這一步；用條件更新避免兩個請求同時結案。
    const updated = await tx.inquiry.updateMany({ where: { id, status: "new" }, data: { status: "handled", handledAt: now } });
    if (updated.count === 0) return { ok: false as const, status: 409 as const, error: "Inquiry already handled" };
    const interaction = await tx.interaction.create({
      data: {
        leadId: inquiry.leadId,
        type: input.type,
        channel: input.channel,
        summary: input.summary,
        result: input.result ?? null,
        metadata: { inquiryId: id, by: "ai-intake" } as Prisma.InputJsonValue,
      },
    });
    await tx.lead.update({
      where: { id: inquiry.leadId },
      data: { lastInteractionAt: now, expiresAt: leadExpiryDate(now) },
    });
    return { ok: true as const, interactionId: interaction.id };
  });
}
