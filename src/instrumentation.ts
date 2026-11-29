// Starts background jobs (lead ingest, data expiry, scheduled publish, weekly insight)
// once per Node.js server process. Opt-in via ENABLE_SCHEDULER=true so that
// `next dev` hot reloads and multi-replica deploys don't run duplicate jobs.

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.ENABLE_SCHEDULER !== "true") return;

  const { default: scheduler } = await import("@/services/scheduler");
  const { ingestLeads } = await import("@/services/lead-ingest");
  const { InsightAnalyzerService } = await import("@/services/insight-analyzer");

  scheduler.scheduleDailyLeadUpdate(async () => {
    const r = await ingestLeads();
    console.log(`[Scheduler] Leads fetched=${r.fetched} created=${r.created} skipped=${r.skipped}`);
  });
  scheduler.scheduleDataExpiry();
  scheduler.scheduleContentPublish();
  scheduler.scheduleWeeklyInsight(() => new InsightAnalyzerService().generateWeeklyReport());
  console.log("[Scheduler] Background jobs started.");
}
