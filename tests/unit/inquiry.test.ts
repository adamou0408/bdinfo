// 網站詢問：表單驗證、honeypot、頻率上限、寫入 CRM、AI 接口驗證。

const db = {
  lead: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
  inquiry: { create: jest.fn(), count: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), updateMany: jest.fn() },
  interaction: { create: jest.fn() },
  $transaction: jest.fn(),
};
jest.mock("@/lib/prisma", () => ({ __esModule: true, default: db, prisma: db }));

import { NextRequest } from "next/server";
import { decryptContactInfo } from "@/lib/encryption";
import { isIntakeAuthorized } from "@/lib/intake-auth";
import {
  INQUIRY_HOURLY_LIMIT,
  INQUIRY_SOURCE,
  INQUIRY_TAG,
  clientIp,
  emailTag,
  phoneTag,
  prismaInquiryStore,
  submitInquiry,
  type InquiryStore,
} from "@/services/inquiry";
import { GET, POST } from "@/app/api/inquiries/route";
import { POST as HANDLED } from "@/app/api/inquiries/[id]/handled/route";

const valid = { name: "王小姐", email: "Wang@Example.com ", company: "", message: "月底對帳要三天，想先盤點" };

function fakeStore(recent = 0): InquiryStore & { saved: unknown[] } {
  const saved: unknown[] = [];
  return {
    saved,
    countRecentByIp: jest.fn(async () => recent),
    save: jest.fn(async (input) => {
      saved.push(input);
      return { inquiryId: "inq-1", leadId: "lead-1", merged: false };
    }),
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db));
});

describe("submitInquiry: 表單驗證", () => {
  it("accepts the three required fields and normalises email", async () => {
    const store = fakeStore();
    const out = await submitInquiry(valid, "1.2.3.4", store);
    expect(out).toEqual({ ok: true, status: 201, inquiryId: "inq-1" });
    expect(store.saved[0]).toMatchObject({ name: "王小姐", email: "wang@example.com", company: "" });
  });

  it("rejects missing name, bad email and empty message with per-field errors", async () => {
    const store = fakeStore();
    const out = await submitInquiry({ name: "", email: "not-an-email", message: "" }, "1.2.3.4", store);
    expect(out.ok).toBe(false);
    if (!out.ok && out.status === 400) {
      expect(Object.keys(out.errors).sort()).toEqual(["email", "message", "name"]);
    } else throw new Error("expected 400");
    expect(store.save).not.toHaveBeenCalled();
  });

  it("rejects over-long fields", async () => {
    const out = await submitInquiry({ ...valid, message: "字".repeat(2001) }, null, fakeStore());
    expect(out.status).toBe(400);
  });
});

describe("submitInquiry: 防垃圾", () => {
  it("honeypot filled → pretends success, saves nothing", async () => {
    const store = fakeStore();
    const out = await submitInquiry({ ...valid, website: "http://spam.example" }, "1.2.3.4", store);
    expect(out).toEqual({ ok: true, status: 201, inquiryId: null });
    expect(store.save).not.toHaveBeenCalled();
    expect(store.countRecentByIp).not.toHaveBeenCalled();
  });

  it(`blocks the ${INQUIRY_HOURLY_LIMIT + 1}th submission from one IP within an hour`, async () => {
    const store = fakeStore(INQUIRY_HOURLY_LIMIT);
    const out = await submitInquiry(valid, "1.2.3.4", store);
    expect(out.status).toBe(429);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("counts only the last hour, by a hash of the IP (never the raw IP)", async () => {
    const store = fakeStore(INQUIRY_HOURLY_LIMIT - 1);
    const now = new Date("2026-11-29T10:00:00Z");
    await submitInquiry(valid, "1.2.3.4", store, now);
    const [ipHash, since] = (store.countRecentByIp as jest.Mock).mock.calls[0];
    expect(ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(ipHash).not.toContain("1.2.3.4");
    expect(since).toEqual(new Date("2026-11-29T09:00:00Z"));
    expect(store.save).toHaveBeenCalled();
  });

  it("takes the first x-forwarded-for address", () => {
    const h = new Headers({ "x-forwarded-for": "9.9.9.9, 10.0.0.1" });
    expect(clientIp(h)).toBe("9.9.9.9");
    expect(clientIp(new Headers())).toBeNull();
  });
});

describe("prismaInquiryStore.save: 寫入 CRM", () => {
  const now = new Date("2026-11-29T10:00:00Z");
  const input = { name: "王小姐", email: "wang@example.com", phone: "", company: "測試公司A", industry: "", message: "想改善對帳", website: "" };

  beforeEach(() => {
    db.inquiry.create.mockResolvedValue({ id: "inq-1" });
    db.interaction.create.mockResolvedValue({ id: "int-1" });
  });

  it("creates a new lead (source 網站詢問, encrypted email) + inquiry + interaction", async () => {
    db.lead.findFirst.mockResolvedValue(null);
    db.lead.create.mockResolvedValue({ id: "lead-new", tags: [] });
    const out = await prismaInquiryStore.save(input, "iphash", now);
    expect(out).toEqual({ inquiryId: "inq-1", leadId: "lead-new", merged: false });

    const data = db.lead.create.mock.calls[0][0].data;
    expect(data.source).toBe(INQUIRY_SOURCE);
    expect(data.companyName).toBe("測試公司A");
    expect(data.tags).toEqual([emailTag("wang@example.com"), INQUIRY_TAG]);
    expect(data.contactInfo).not.toContain("wang@example.com");
    expect(decryptContactInfo(data.contactInfo)).toEqual({ email: "wang@example.com", contactName: "王小姐" });
    expect(data.lastInteractionAt).toEqual(now);

    const inq = db.inquiry.create.mock.calls[0][0].data;
    expect(inq).toMatchObject({ leadId: "lead-new", ipHash: "iphash" });
    expect(decryptContactInfo(inq.payload)).toMatchObject({ email: "wang@example.com", message: "想改善對帳" });

    const it = db.interaction.create.mock.calls[0][0].data;
    expect(it).toMatchObject({ leadId: "lead-new", type: "message", channel: "網站表單" });
  });

  it("uses 稱呼（個人） as the lead name when no company is given", async () => {
    db.lead.findFirst.mockResolvedValue(null);
    db.lead.create.mockResolvedValue({ id: "lead-new", tags: [] });
    await prismaInquiryStore.save({ ...input, company: "" }, null, now);
    expect(db.lead.findFirst).toHaveBeenCalledTimes(1); // email only, no company lookup
    expect(db.lead.create.mock.calls[0][0].data.companyName).toBe("王小姐（個人）");
  });

  it("merges into an existing lead found by email, keeping existing contact fields", async () => {
    const { encryptContactInfo } = await import("@/lib/encryption");
    db.lead.findFirst.mockResolvedValueOnce({
      id: "lead-old",
      tags: ["ban:12345678"],
      contactInfo: encryptContactInfo({ address: "臺中市某路 1 號", contactName: "原聯絡人" }),
    });
    db.lead.update.mockResolvedValue({ id: "lead-old" });
    const out = await prismaInquiryStore.save(input, null, now);
    expect(out.merged).toBe(true);
    expect(db.lead.create).not.toHaveBeenCalled();
    const data = db.lead.update.mock.calls[0][0].data;
    expect(decryptContactInfo(data.contactInfo)).toEqual({
      address: "臺中市某路 1 號",
      contactName: "原聯絡人",
      email: "wang@example.com",
    });
    expect(data.tags).toEqual(["ban:12345678", emailTag("wang@example.com"), INQUIRY_TAG]);
  });

  it("falls back to an exact company-name match", async () => {
    db.lead.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: "lead-co", tags: [], contactInfo: null });
    db.lead.update.mockResolvedValue({ id: "lead-co" });
    const out = await prismaInquiryStore.save(input, null, now);
    expect(db.lead.findFirst.mock.calls[1][0]).toEqual({ where: { companyName: "測試公司A" } });
    expect(out).toMatchObject({ leadId: "lead-co", merged: true });
  });
});

describe("AI 接口驗證", () => {
  const TOKEN = "t".repeat(40);
  const OLD = process.env.INTAKE_API_TOKEN;
  afterEach(() => {
    if (OLD === undefined) delete process.env.INTAKE_API_TOKEN;
    else process.env.INTAKE_API_TOKEN = OLD;
  });

  it("isIntakeAuthorized: refuses when no token is configured, even with a header", () => {
    expect(isIntakeAuthorized("Bearer anything", undefined)).toBe(false);
    expect(isIntakeAuthorized("Bearer ", "")).toBe(false);
    expect(isIntakeAuthorized("Bearer short", "short")).toBe(false); // < 16 chars counts as not configured
  });
  it("isIntakeAuthorized: wrong / missing / malformed header", () => {
    expect(isIntakeAuthorized(null, TOKEN)).toBe(false);
    expect(isIntakeAuthorized(`Bearer ${TOKEN}x`, TOKEN)).toBe(false);
    expect(isIntakeAuthorized(TOKEN, TOKEN)).toBe(false);
    expect(isIntakeAuthorized(`Basic ${TOKEN}`, TOKEN)).toBe(false);
  });
  it("isIntakeAuthorized: correct token", () => {
    expect(isIntakeAuthorized(`Bearer ${TOKEN}`, TOKEN)).toBe(true);
    expect(isIntakeAuthorized(`bearer  ${TOKEN} `, TOKEN)).toBe(true);
  });

  const get = (auth?: string) =>
    GET(new NextRequest("http://localhost/api/inquiries?status=new", { headers: auth ? { authorization: auth } : {} }));

  it("GET /api/inquiries: 401 without INTAKE_API_TOKEN set", async () => {
    delete process.env.INTAKE_API_TOKEN;
    expect((await get(`Bearer ${TOKEN}`)).status).toBe(401);
    expect(db.inquiry.findMany).not.toHaveBeenCalled();
  });

  it("GET /api/inquiries: 401 with no header or a wrong token", async () => {
    process.env.INTAKE_API_TOKEN = TOKEN;
    expect((await get()).status).toBe(401);
    expect((await get("Bearer wrong-token-wrong-token")).status).toBe(401);
    expect(db.inquiry.findMany).not.toHaveBeenCalled();
  });

  it("GET /api/inquiries: correct token returns new inquiries with decrypted contact", async () => {
    process.env.INTAKE_API_TOKEN = TOKEN;
    const { encryptContactInfo } = await import("@/lib/encryption");
    db.inquiry.findMany.mockResolvedValue([
      {
        id: "inq-1",
        status: "new",
        createdAt: new Date("2026-11-29T10:00:00Z"),
        handledAt: null,
        payload: encryptContactInfo({ name: "王小姐", email: "wang@example.com", message: "想改善對帳" }),
        lead: { id: "lead-1", companyName: "王小姐（個人）", pipelineStage: "discovered", source: "網站詢問" },
      },
    ]);
    const res = await get(`Bearer ${TOKEN}`);
    expect(res.status).toBe(200);
    expect(db.inquiry.findMany.mock.calls[0][0].where).toEqual({ status: "new" });
    const body = await res.json();
    expect(body.data[0]).toMatchObject({ id: "inq-1", name: "王小姐", email: "wang@example.com", company: null, message: "想改善對帳" });
  });

  const handled = (auth: string | undefined, body: unknown) =>
    HANDLED(
      new NextRequest("http://localhost/api/inquiries/inq-1/handled", {
        method: "POST",
        headers: { "content-type": "application/json", ...(auth ? { authorization: auth } : {}) },
        body: JSON.stringify(body),
      }),
      { params: { id: "inq-1" } },
    );

  it("POST handled: 401 without / with wrong token", async () => {
    delete process.env.INTAKE_API_TOKEN;
    expect((await handled(`Bearer ${TOKEN}`, { summary: "已回信" })).status).toBe(401);
    process.env.INTAKE_API_TOKEN = TOKEN;
    expect((await handled("Bearer nope-nope-nope-nope", { summary: "已回信" })).status).toBe(401);
    expect(db.inquiry.updateMany).not.toHaveBeenCalled();
  });

  it("POST handled: marks handled, records the interaction from the request, bumps the lead", async () => {
    process.env.INTAKE_API_TOKEN = TOKEN;
    db.inquiry.findUnique.mockResolvedValue({ id: "inq-1", leadId: "lead-1", status: "new" });
    db.inquiry.updateMany.mockResolvedValue({ count: 1 });
    db.interaction.create.mockResolvedValue({ id: "int-9" });
    const res = await handled(`Bearer ${TOKEN}`, { summary: "已回信，提議 12/2 下午視訊", result: "等對方回覆" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, interactionId: "int-9" });
    expect(db.inquiry.updateMany.mock.calls[0][0].where).toEqual({ id: "inq-1", status: "new" });
    expect(db.interaction.create.mock.calls[0][0].data).toMatchObject({
      leadId: "lead-1",
      type: "message",
      channel: "email",
      summary: "已回信，提議 12/2 下午視訊",
      result: "等對方回覆",
    });
    expect(db.lead.update).toHaveBeenCalled();
  });

  it("POST handled: 409 when already handled, 404 when unknown, 400 without summary", async () => {
    process.env.INTAKE_API_TOKEN = TOKEN;
    db.inquiry.findUnique.mockResolvedValueOnce({ id: "inq-1", leadId: "lead-1", status: "handled" });
    db.inquiry.updateMany.mockResolvedValueOnce({ count: 0 });
    expect((await handled(`Bearer ${TOKEN}`, { summary: "x" })).status).toBe(409);
    db.inquiry.findUnique.mockResolvedValueOnce(null);
    expect((await handled(`Bearer ${TOKEN}`, { summary: "x" })).status).toBe(404);
    expect((await handled(`Bearer ${TOKEN}`, {})).status).toBe(400);
    expect(db.interaction.create).not.toHaveBeenCalled();
  });
});

describe("POST /api/inquiries (public form)", () => {
  const post = (body: unknown) =>
    POST(
      new NextRequest("http://localhost/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "5.6.7.8" },
        body: JSON.stringify(body),
      }),
    );

  it("201 on a valid submission, 400 with field errors otherwise", async () => {
    db.inquiry.count.mockResolvedValue(0);
    db.lead.findFirst.mockResolvedValue(null);
    db.lead.create.mockResolvedValue({ id: "lead-new", tags: [] });
    db.inquiry.create.mockResolvedValue({ id: "inq-1" });
    db.interaction.create.mockResolvedValue({ id: "int-1" });
    expect((await post(valid)).status).toBe(201);
    const bad = await post({ ...valid, email: "x" });
    expect(bad.status).toBe(400);
    expect((await bad.json()).errors.email).toBeTruthy();
  });

  it("429 once the hourly limit is reached", async () => {
    db.inquiry.count.mockResolvedValue(INQUIRY_HOURLY_LIMIT);
    expect((await post(valid)).status).toBe(429);
    expect(db.lead.create).not.toHaveBeenCalled();
  });
});

describe("inquiry attribution", () => {
  const { inquiryAttribution } = jest.requireActual("@/services/inquiry") as typeof import("@/services/inquiry");
  it("keeps only host, path, utm and a valid note slug", () => {
    expect(
      inquiryAttribution({
        landingPath: "/notes/line-group-orders?x=1",
        referrer: "https://www.facebook.com/some/post?id=1",
        utmSource: "Facebook",
        utmCampaign: "w1p2",
        noteSlug: "line-group-orders",
      }),
    ).toEqual({ landingPath: "/notes/line-group-orders", referrerHost: "facebook.com", utmSource: "facebook", utmCampaign: "w1p2", noteSlug: "line-group-orders" });
    expect(inquiryAttribution({ noteSlug: "<x>", landingPath: "/dashboard" })).toMatchObject({ noteSlug: null, landingPath: null });
    expect(inquiryAttribution(undefined)).toEqual({ landingPath: null, referrerHost: null, utmSource: null, utmCampaign: null, noteSlug: null });
  });
  it("accepts a form without attribution and drops a malformed one", async () => {
    const store = fakeStore();
    expect((await submitInquiry({ ...valid, attribution: "junk" }, "1.2.3.4", store)).ok).toBe(true);
    expect((store.saved[0] as { attribution?: unknown }).attribution).toBeUndefined();
  });
});

describe("2026-11-29 精簡表單：contact／行業，舊格式向下相容", () => {
  it("old cross-site format { name, email, company, message } still succeeds (no industry, no phone)", async () => {
    const store = fakeStore();
    const out = await submitInquiry({ name: "林先生", email: "lin@example.com", company: "某公司", message: "想把報價單改成線上" }, "1.2.3.4", store);
    expect(out.ok).toBe(true);
    expect(store.saved[0]).toMatchObject({ email: "lin@example.com", phone: "", industry: "", company: "某公司" });
  });

  it("old format with unknown extra fields is not rejected", async () => {
    const store = fakeStore();
    const out = await submitInquiry({ ...valid, budget: "?", source_site: "aixmoment.com", extra: 1 }, "1.2.3.4", store);
    expect(out.ok).toBe(true);
  });

  it("new form: contact with @ → email; without → phone; industry kept", async () => {
    const a = fakeStore();
    await submitInquiry({ name: "王小姐", contact: "Wang@Example.com", industry: "餐飲", message: "對帳太慢" }, null, a);
    expect(a.saved[0]).toMatchObject({ email: "wang@example.com", phone: "", industry: "餐飲" });
    const b = fakeStore();
    await submitInquiry({ name: "王小姐", contact: "0912-345-678", industry: "餐飲", message: "對帳太慢" }, null, b);
    expect(b.saved[0]).toMatchObject({ email: "", phone: "0912-345-678" });
  });

  it("needs email or phone; errors land on contact for the new form, on email for the old format", async () => {
    const out = await submitInquiry({ name: "王小姐", contact: "", message: "對帳太慢" }, null, fakeStore());
    expect(out.ok).toBe(false);
    if (!out.ok && out.status === 400) expect(Object.keys(out.errors)).toEqual(["email"]);
    const bad = await submitInquiry({ name: "王小姐", contact: "abc", message: "對帳太慢" }, null, fakeStore());
    if (!bad.ok && bad.status === 400) expect(Object.keys(bad.errors)).toEqual(["contact"]);
    else throw new Error("expected 400");
    const old = await submitInquiry({ name: "王小姐", email: "", message: "對帳太慢" }, null, fakeStore());
    if (!old.ok && old.status === 400) expect(old.errors.email).toBe("請留 email 或電話其中一個");
    else throw new Error("expected 400");
  });

  it("phone-only inquiry: lead tagged by phone hash, phone encrypted, industry on the lead", async () => {
    db.inquiry.create.mockResolvedValue({ id: "inq-1" });
    db.interaction.create.mockResolvedValue({ id: "int-1" });
    db.lead.findFirst.mockResolvedValue(null);
    db.lead.create.mockResolvedValue({ id: "lead-new", tags: [] });
    await prismaInquiryStore.save(
      { name: "陳先生", email: "", phone: "0912 345 678", company: "", industry: "製造", message: "排程", website: "" },
      null,
      new Date(),
    );
    const data = db.lead.create.mock.calls[0][0].data;
    expect(data.tags).toEqual([phoneTag("0912-345-678"), INQUIRY_TAG]);
    expect(data.industry).toBe("製造");
    expect(data.contactInfo).not.toContain("0912");
    expect(decryptContactInfo(data.contactInfo)).toEqual({ phone: "0912 345 678", contactName: "陳先生" });
    const inq = decryptContactInfo(db.inquiry.create.mock.calls[0][0].data.payload);
    expect(inq).toEqual({ name: "陳先生", phone: "0912 345 678", industry: "製造", message: "排程" });
  });

  it("POST /api/inquiries cross-site with the old format from aixmoment.com → 201", async () => {
    db.inquiry.count.mockResolvedValue(0);
    db.lead.findFirst.mockResolvedValue(null);
    db.lead.create.mockResolvedValue({ id: "lead-new", tags: [] });
    db.inquiry.create.mockResolvedValue({ id: "inq-1" });
    db.interaction.create.mockResolvedValue({ id: "int-1" });
    const res = await POST(
      new NextRequest("https://biz.aixmoment.com/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://aixmoment.com", host: "biz.aixmoment.com" },
        body: JSON.stringify({ name: "林先生", email: "lin@example.com", company: "", message: "想把報價單改成線上", website: "" }),
      }),
    );
    expect(res.status).toBe(201);
    expect(res.headers.get("access-control-allow-origin")).toBe("https://aixmoment.com");
    expect(db.inquiry.create.mock.calls[0][0].data.sourceSite).toBe("aixmoment.com");
  });
});
