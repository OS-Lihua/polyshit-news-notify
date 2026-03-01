import { prisma } from "@/lib/prisma";
import { fetchAllActiveMarkets, filterExtremeMarkets } from "./client";
import type { ParsedMarket } from "./types";
import { postTweet } from "@/lib/publishers/twitter";
import { sendTelegramMessage } from "@/lib/publishers/telegram";

const DEFAULT_THRESHOLD = parseFloat(process.env.DEFAULT_THRESHOLD || "0.90");

export async function syncMarkets(): Promise<{
  total: number;
  new: number;
  updated: number;
  published: number;
}> {
  console.log("[Sync] Starting market sync...");
  
  const markets = await fetchAllActiveMarkets();
  console.log(`[Sync] Fetched ${markets.length} markets from Polymarket`);
  
  const { yesConfirmed, noConfirmed } = filterExtremeMarkets(markets, DEFAULT_THRESHOLD);
  console.log(`[Sync] Found ${yesConfirmed.length} YES confirmed (≥${DEFAULT_THRESHOLD * 100}%), ${noConfirmed.length} NO confirmed (≤${(1 - DEFAULT_THRESHOLD) * 100}%)`);
  
  let newCount = 0;
  let updatedCount = 0;
  let publishedCount = 0;
  
  for (const market of yesConfirmed) {
    const result = await processMarket(market, "YES_CONFIRMED");
    if (result.isNew) newCount++;
    if (result.wasUpdated) updatedCount++;
    if (result.wasPublished) publishedCount++;
  }
  
  for (const market of noConfirmed) {
    const result = await processMarket(market, "NO_CONFIRMED");
    if (result.isNew) newCount++;
    if (result.wasUpdated) updatedCount++;
    if (result.wasPublished) publishedCount++;
  }
  
  console.log(`[Sync] Complete: ${newCount} new, ${updatedCount} updated, ${publishedCount} published`);
  
  return {
    total: markets.length,
    new: newCount,
    updated: updatedCount,
    published: publishedCount,
  };
}

function detectThresholdCrossing(
  prevProb: number,
  currProb: number,
  threshold: number = DEFAULT_THRESHOLD
): { crossedToYes: boolean; crossedToNo: boolean } {
  const lowThreshold = 1 - threshold;
  const crossedToYes = prevProb < threshold && currProb >= threshold;
  const crossedToNo = prevProb > lowThreshold && currProb <= lowThreshold;
  return { crossedToYes, crossedToNo };
}

async function processMarket(
  market: ParsedMarket,
  newState: "YES_CONFIRMED" | "NO_CONFIRMED"
): Promise<{ isNew: boolean; wasUpdated: boolean; wasPublished: boolean }> {
  const existing = await prisma.market.findUnique({
    where: {
      source_sourceId: {
        source: "POLYMARKET",
        sourceId: market.id,
      },
    },
  });
  
  const marketData = {
    source: "POLYMARKET" as const,
    sourceId: market.id,
    conditionId: market.conditionId,
    question: market.question,
    description: market.description,
    slug: market.slug,
    probability: market.probability,
    imageUrl: market.imageUrl,
    volume: market.volume,
    liquidity: market.liquidity,
    endDate: market.endDate,
    sourceUrl: market.sourceUrl,
  };
  
  let isNew = false;
  let wasUpdated = false;
  let wasPublished = false;
  
  if (!existing) {
    await prisma.market.create({
      data: {
        ...marketData,
        state: newState,
        previousProbability: market.probability,
        yesPublished: newState === "YES_CONFIRMED",
        noPublished: newState === "NO_CONFIRMED",
      },
    });
    isNew = true;
    
    console.log(`[Sync] New market stored (no publish): "${market.question.substring(0, 50)}..." @ ${(market.probability * 100).toFixed(1)}%`);
    
  } else {
    const prevProb = existing.previousProbability ?? existing.probability;
    const currProb = market.probability;
    
    const { crossedToYes, crossedToNo } = detectThresholdCrossing(prevProb, currProb, DEFAULT_THRESHOLD);
    
    const shouldPublish = 
      (crossedToYes && newState === "YES_CONFIRMED" && !existing.yesPublished) ||
      (crossedToNo && newState === "NO_CONFIRMED" && !existing.noPublished);
    
    const updated = await prisma.market.update({
      where: { id: existing.id },
      data: {
        ...marketData,
        state: newState,
        previousProbability: existing.probability,
      },
    });
    wasUpdated = true;
    
    if (shouldPublish) {
      const direction = newState === "YES_CONFIRMED" ? "YES" : "NO";
      console.log(`[Sync] Threshold crossed! ${(prevProb * 100).toFixed(1)}% → ${(currProb * 100).toFixed(1)}%, publishing: "${market.question.substring(0, 50)}..."`);
      
      const publishResult = await publishMarket(updated, direction);
      wasPublished = publishResult;
      
      if (wasPublished) {
        await prisma.market.update({
          where: { id: updated.id },
          data: newState === "YES_CONFIRMED" 
            ? { yesPublished: true }
            : { noPublished: true },
        });
      }
    }
  }
  
  return { isNew, wasUpdated, wasPublished };
}

async function publishMarket(
  market: Awaited<ReturnType<typeof prisma.market.create>>,
  direction: "YES" | "NO"
): Promise<boolean> {
  let anySuccess = false;
  
  try {
    const twitterResult = await postTweet(market, direction);
    
    await prisma.publication.create({
      data: {
        marketId: market.id,
        channel: "TWITTER",
        direction,
        status: twitterResult.success ? "SUCCESS" : "FAILED",
        externalId: twitterResult.tweetId,
        error: twitterResult.error,
        publishedAt: twitterResult.success ? new Date() : null,
      },
    });
    
    if (twitterResult.success) anySuccess = true;
  } catch (error) {
    console.error("[Sync] Twitter publish error:", error);
  }
  
  try {
    const telegramResult = await sendTelegramMessage(market, direction);
    
    await prisma.publication.create({
      data: {
        marketId: market.id,
        channel: "TELEGRAM",
        direction,
        status: telegramResult.success ? "SUCCESS" : "FAILED",
        externalId: telegramResult.messageId?.toString(),
        error: telegramResult.error,
        publishedAt: telegramResult.success ? new Date() : null,
      },
    });
    
    if (telegramResult.success) anySuccess = true;
  } catch (error) {
    console.error("[Sync] Telegram publish error:", error);
  }
  
  return anySuccess;
}

export async function getSyncStats(): Promise<{
  totalMarkets: number;
  yesConfirmed: number;
  noConfirmed: number;
  pending: number;
  totalPublications: number;
  successfulPublications: number;
}> {
  const [
    totalMarkets,
    yesConfirmed,
    noConfirmed,
    pending,
    totalPublications,
    successfulPublications,
  ] = await Promise.all([
    prisma.market.count(),
    prisma.market.count({ where: { state: "YES_CONFIRMED" } }),
    prisma.market.count({ where: { state: "NO_CONFIRMED" } }),
    prisma.market.count({ where: { state: "PENDING" } }),
    prisma.publication.count(),
    prisma.publication.count({ where: { status: "SUCCESS" } }),
  ]);
  
  return {
    totalMarkets,
    yesConfirmed,
    noConfirmed,
    pending,
    totalPublications,
    successfulPublications,
  };
}
