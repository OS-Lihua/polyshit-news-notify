import { TwitterApi } from "twitter-api-v2";
import type { Market } from "@prisma/client";
import { formatTwitterMessage } from "./formatters";

// Initialize Twitter client
function getTwitterClient(): TwitterApi | null {
  const apiKey = process.env.TWITTER_API_KEY;
  const apiSecret = process.env.TWITTER_API_SECRET;
  const accessToken = process.env.TWITTER_ACCESS_TOKEN;
  const accessSecret = process.env.TWITTER_ACCESS_SECRET;

  if (!apiKey || !apiSecret || !accessToken || !accessSecret) {
    console.warn("Twitter API credentials not configured");
    return null;
  }

  return new TwitterApi({
    appKey: apiKey,
    appSecret: apiSecret,
    accessToken: accessToken,
    accessSecret: accessSecret,
  });
}

/**
 * Post a tweet about a market
 */
export async function postTweet(
  market: Market,
  direction: "YES" | "NO"
): Promise<{ success: boolean; tweetId?: string; error?: string }> {
  const client = getTwitterClient();
  
  if (!client) {
    return { success: false, error: "Twitter client not configured" };
  }

  try {
    const message = formatTwitterMessage(market, direction);
    
    // Ensure message is within Twitter's limit
    if (message.length > 280) {
      console.warn(`Tweet too long (${message.length} chars), truncating...`);
    }

    const { data } = await client.v2.tweet(message.substring(0, 280));
    
    console.log(`Tweet posted successfully: ${data.id}`);
    return { success: true, tweetId: data.id };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Failed to post tweet:", errorMessage);
    
    // Check for rate limit
    if (errorMessage.includes("429") || errorMessage.includes("rate limit")) {
      return { success: false, error: "Rate limit exceeded" };
    }
    
    return { success: false, error: errorMessage };
  }
}

/**
 * Check Twitter API connectivity
 */
export async function checkTwitterConnection(): Promise<boolean> {
  const client = getTwitterClient();
  if (!client) return false;

  try {
    await client.v2.me();
    return true;
  } catch {
    return false;
  }
}
