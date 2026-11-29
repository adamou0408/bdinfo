// Spec: specs/market-development-tool/spec.md — US-MD-001 (每日自動更新潛在客戶名單)

import prisma from "@/lib/prisma";
import { encryptContactInfo } from "@/lib/encryption";
import { Prisma } from "@prisma/client";
import { leadExpiryDate } from "@/lib/lead-rules";
import leadScraperService, {
  LeadData,
  LeadScraperService,
  SourceReport,
  isStatefulSource,
} from "@/services/lead-scraper";

export interface IngestResult {
  fetched: number;
  created: number;
  skipped: number;
}

export type IngestTrigger = "scheduler" | "manual";

export interface IngestRunRecord extends IngestResult {
  trigger: IngestTrigger;
  /** ok = every source answered; partial = some source failed; failed = the run itself threw. */
  status: "ok" | "partial" | "failed";
  sources: SourceReport[];
  error?: string;
  startedAt: Date;
  finishedAt: Date;
}

/** Minimal persistence port so the ingest logic is testable without a database. */
export interface LeadStore {
  exists(lead: LeadData): Promise<boolean>;
  create(lead: LeadData): Promise<void>;
  /** Small key/value state kept between runs (e.g. GCIS offsets). Optional so simple stores stay simple. */
  loadState?(key: string): Promise<unknown>;
  saveState?(key: string, value: unknown): Promise<void>;
  /** Persist the outcome of each run, shown on the dashboard as "上次匯入". */
  recordRun?(run: IngestRunRecord): Promise<void>;
}

export function leadTags(lead: LeadData): string[] {
  const tags = [
    ...(lead.businessId ? [`ban:${lead.businessId}`] : []),
    ...(lead.dedupeKey ? [lead.dedupeKey] : []),
    ...(lead.tags ?? []),
  ];
  return Array.from(new Set(tags));
}

export const prismaLeadStore: LeadStore = {
  async exists(lead) {
    const found = await prisma.lead.findFirst({
      where: lead.businessId
        ? { OR: [{ tags: { has: `ban:${lead.businessId}` } }, { companyName: lead.companyName }] }
        : lead.dedupeKey
          ? // Office names repeat across cities, so match on the key only.
            { tags: { has: lead.dedupeKey } }
          : { companyName: lead.companyName },
      select: { id: true },
    });
    return Boolean(found);
  },
  async create(lead) {
    await prisma.lead.create({
      data: {
        companyName: lead.companyName,
        industry: lead.industry,
        scale: lead.scale,
        contactInfo: lead.contactInfo ? encryptContactInfo(lead.contactInfo) : null,
        source: lead.source,
        sourceUrl: lead.sourceUrl,
        digitalMaturity: lead.digitalMaturity,
        tags: leadTags(lead),
        expiresAt: leadExpiryDate(new Date()),
      },
    });
  },
  async loadState(key) {
    const row = await prisma.appState.findUnique({ where: { key } });
    return row?.value ?? null;
  },
  async saveState(key, value) {
    const json = value as Prisma.InputJsonValue;
    await prisma.appState.upsert({ where: { key }, create: { key, value: json }, update: { value: json } });
  },
  async recordRun(run) {
    await prisma.ingestRun.create({
      data: {
        trigger: run.trigger,
        status: run.status,
        fetched: run.fetched,
        created: run.created,
        skipped: run.skipped,
        sources: run.sources as unknown as Prisma.InputJsonValue,
        error: run.error ?? null,
        startedAt: run.startedAt,
        finishedAt: run.finishedAt,
      },
    });
  },
};

export async function ingestLeads(
  scraper: LeadScraperService = leadScraperService,
  store: LeadStore = prismaLeadStore,
  maxDigitalMaturity = process.env.LEAD_MAX_DIGITAL_MATURITY ?? "medium",
  trigger: IngestTrigger = "manual",
): Promise<IngestResult> {
  const startedAt = new Date();
  let result: IngestResult = { fetched: 0, created: 0, skipped: 0 };
  const record = async (status: IngestRunRecord["status"], error?: string) => {
    if (!store.recordRun) return;
    try {
      await store.recordRun({
        ...result,
        trigger,
        status,
        sources: scraper.lastReport,
        ...(error ? { error } : {}),
        startedAt,
        finishedAt: new Date(),
      });
    } catch (err) {
      console.error("[ingest] could not record run:", err);
    }
  };

  try {
    const stateful = scraper.sources.filter(isStatefulSource);
    if (store.loadState) {
      for (const s of stateful) s.loadState(await store.loadState(s.stateKey));
    }

    const scraped = await scraper.scrapeAll();
    const leads = scraper.filterByDigitalMaturity(scraped, maxDigitalMaturity);
    let created = 0;
    let skipped = 0;
    for (const lead of leads) {
      if (await store.exists(lead)) {
        skipped++;
        continue;
      }
      await store.create(lead);
      created++;
    }
    result = { fetched: scraped.length, created, skipped };

    // Save offsets only after the leads are stored, so a crash mid-run re-reads the same page.
    if (store.saveState) {
      for (const s of stateful) await store.saveState(s.stateKey, s.saveState());
    }
  } catch (err) {
    await record("failed", err instanceof Error ? err.message : String(err));
    throw err;
  }

  await record(scraper.lastReport.some((r) => r.error) ? "partial" : "ok");
  return result;
}
