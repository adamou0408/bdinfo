// Spec: specs/market-development-tool/spec.md — US-MD-001 (每日自動更新潛在客戶名單)

import prisma from "@/lib/prisma";
import { encryptContactInfo } from "@/lib/encryption";
import leadScraperService, { LeadData, LeadScraperService } from "@/services/lead-scraper";

export interface IngestResult {
  fetched: number;
  created: number;
  skipped: number;
}

/** Minimal persistence port so the ingest logic is testable without a database. */
export interface LeadStore {
  exists(lead: LeadData): Promise<boolean>;
  create(lead: LeadData): Promise<void>;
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
      },
    });
  },
};

export async function ingestLeads(
  scraper: LeadScraperService = leadScraperService,
  store: LeadStore = prismaLeadStore,
  maxDigitalMaturity = process.env.LEAD_MAX_DIGITAL_MATURITY ?? "medium",
): Promise<IngestResult> {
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
  return { fetched: scraped.length, created, skipped };
}
