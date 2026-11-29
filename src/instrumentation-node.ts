// Node.js-only scheduler bootstrap, imported from instrumentation.ts.
// Kept in its own module so the edge bundle never pulls in crypto/prisma.

import scheduler from "@/services/scheduler";
import { ingestLeads } from "@/services/lead-ingest";
import { InsightAnalyzerService } from "@/services/insight-analyzer";

if (process.env.ENABLE_SCHEDULER === "true") {
  scheduler.scheduleDailyLeadUpdate(async () => {
    const r = await ingestLeads(undefined, undefined, undefined, "scheduler");
    console.log(`[Scheduler] Leads fetched=${r.fetched} created=${r.created} skipped=${r.skipped}`);
  });
  scheduler.scheduleDataExpiry();
  scheduler.scheduleContentPublish();
  scheduler.scheduleWeeklyInsight(() => new InsightAnalyzerService().generateWeeklyReport());
  console.log("[Scheduler] Background jobs started.");
}
