let isRunning = false;
let syncInterval: ReturnType<typeof setInterval> | null = null;

export function startSyncScheduler() {
  if (isRunning) {
    console.log("[Scheduler] Already running, skipping...");
    return;
  }
  
  isRunning = true;
  const intervalMs = parseInt(process.env.FETCH_INTERVAL_MS || "60000");
  
  console.log(`[Scheduler] Starting sync scheduler (interval: ${intervalMs}ms)`);
  
  setTimeout(async () => {
    await runSync();
    
    syncInterval = setInterval(runSync, intervalMs);
  }, 5000);
}

export function stopSyncScheduler() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
  isRunning = false;
  console.log("[Scheduler] Stopped");
}

async function runSync() {
  try {
    const { syncMarkets } = await import("./sync");
    const result = await syncMarkets();
    console.log(`[Scheduler] Sync complete: ${result.new} new, ${result.updated} updated, ${result.published} published`);
  } catch (error) {
    console.error("[Scheduler] Sync failed:", error);
  }
}
