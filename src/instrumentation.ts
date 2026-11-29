// Starts background jobs (lead ingest, data expiry, scheduled publish, weekly insight)
// once per Node.js server process. Opt-in via ENABLE_SCHEDULER=true so that
// `next dev` hot reloads and multi-replica deploys don't run duplicate jobs.

export async function register() {
  // NEXT_RUNTIME is inlined at build time, so the edge bundle drops this import.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation-node");
  }
}
