import { NextResponse } from "next/server";
import { syncMarkets } from "@/lib/polymarket/sync";

// Vercel Cron or external trigger
export const dynamic = "force-dynamic";
export const maxDuration = 60; // Allow up to 60 seconds

/**
 * Cron endpoint to sync markets from Polymarket
 * Can be triggered by:
 * 1. Vercel Cron (configure in vercel.json)
 * 2. External cron service (e.g., cron-job.org)
 * 3. Manual trigger from admin
 */
export async function GET(request: Request) {
  // Optional: Verify cron secret for security
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  
  try {
    const startTime = Date.now();
    const result = await syncMarkets();
    const duration = Date.now() - startTime;
    
    return NextResponse.json({
      success: true,
      ...result,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Sync failed:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// Also support POST for manual triggers
export async function POST(request: Request) {
  return GET(request);
}
