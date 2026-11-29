// Spec: specs/market-development-tool/spec.md — US-MD-001, US-MD-002, US-MD-004
// Task: specs/market-development-tool/tasks.md — Task 11

import cron from "node-cron";
import prisma from "@/lib/prisma";
import { purgeLeads } from "@/lib/lead-rules";
import { purgeTraffic } from "@/services/traffic";

export class SchedulerService {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private jobs: any[] = [];

  // Daily: Update lead list + check expired data
  scheduleDailyLeadUpdate(scrapeCallback: () => Promise<void>) {
    const job = cron.schedule("0 2 * * *", async () => {
      console.log("[Scheduler] Running daily lead update...");
      try {
        await scrapeCallback();
        console.log("[Scheduler] Daily lead update completed.");
      } catch (error) {
        console.error("[Scheduler] Daily lead update failed:", error);
      }
    });
    this.jobs.push(job);
    return job;
  }

  // Daily: delete expired leads and deletion requests (rules in src/lib/lead-rules.ts),
  // page views past retention and old traffic salts (src/services/traffic.ts)
  scheduleDataExpiry() {
    const job = cron.schedule("0 3 * * *", async () => {
      console.log("[Scheduler] Purging expired leads...");
      try {
        const r = await purgeLeads(prisma);
        console.log(`[Scheduler] Deleted ${r.expired} expired leads, ${r.requested} per deletion request.`);
        const t = await purgeTraffic(prisma);
        console.log(`[Scheduler] Deleted ${t.pageViews} page views past retention, ${t.salts} old traffic salts.`);
      } catch (error) {
        console.error("[Scheduler] Data expiry check failed:", error);
      }
    });
    this.jobs.push(job);
    return job;
  }

  // Publish scheduled content
  scheduleContentPublish() {
    const job = cron.schedule("*/5 * * * *", async () => {
      try {
        const now = new Date();
        const readyToPublish = await prisma.content.findMany({
          where: {
            status: "approved",
            scheduledAt: { lte: now },
          },
        });

        for (const content of readyToPublish) {
          await prisma.content.update({
            where: { id: content.id },
            data: { status: "published", publishedAt: now },
          });
          console.log(`[Scheduler] Published content: ${content.title}`);
          // In production: call social media API here
        }
      } catch (error) {
        console.error("[Scheduler] Content publish failed:", error);
      }
    });
    this.jobs.push(job);
    return job;
  }

  // Weekly: Generate insight report
  scheduleWeeklyInsight(generateCallback: () => Promise<void>) {
    const job = cron.schedule("0 9 * * 1", async () => {
      console.log("[Scheduler] Generating weekly insight report...");
      try {
        await generateCallback();
        console.log("[Scheduler] Weekly insight report completed.");
      } catch (error) {
        console.error("[Scheduler] Weekly insight report failed:", error);
      }
    });
    this.jobs.push(job);
    return job;
  }

  stopAll() {
    this.jobs.forEach((j) => j.stop());
    this.jobs = [];
  }
}

export default new SchedulerService();
