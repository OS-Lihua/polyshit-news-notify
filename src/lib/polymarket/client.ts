import type {
  PolymarketMarket,
  PolymarketEvent,
  ParsedMarket,
  FetchMarketsOptions,
} from "./types";

const GAMMA_API_BASE = "https://gamma-api.polymarket.com";
const POLYMARKET_BASE = "https://polymarket.com";

/**
 * Parse raw Polymarket market data into a cleaner format
 */
function parseMarket(raw: PolymarketMarket): ParsedMarket {
  // Parse outcome prices - typically "[0.65, 0.35]" for Yes/No markets
  let probability = 0.5;
  let outcomes: string[] = ["Yes", "No"];

  try {
    const prices = JSON.parse(raw.outcomePrices || "[]") as number[];
    const parsedOutcomes = JSON.parse(raw.outcomes || '["Yes", "No"]') as string[];
    
    if (prices.length > 0) {
      // First outcome is typically "Yes" - that's the probability we track
      probability = typeof prices[0] === "string" ? parseFloat(prices[0]) : prices[0];
    }
    if (parsedOutcomes.length > 0) {
      outcomes = parsedOutcomes;
    }
  } catch {
    console.warn(`Failed to parse market ${raw.id} prices/outcomes`);
  }

  return {
    id: raw.id,
    question: raw.question,
    slug: raw.slug,
    conditionId: raw.conditionId,
    description: raw.description,
    
    probability,
    outcomes,
    
    imageUrl: raw.image || raw.icon,
    volume: parseFloat(raw.volume || "0"),
    volume24hr: parseFloat(raw.volume24hr || "0"),
    liquidity: raw.liquidityNum || 0,
    
    isActive: raw.active && !raw.closed && !raw.archived,
    isClosed: raw.closed,
    
    endDate: raw.endDate ? new Date(raw.endDate) : undefined,
    
    sourceUrl: `${POLYMARKET_BASE}/event/${raw.slug}`,
  };
}

/**
 * Fetch markets from Polymarket Gamma API
 */
export async function fetchMarkets(
  options: FetchMarketsOptions = {}
): Promise<ParsedMarket[]> {
  const {
    limit = 100,
    offset = 0,
    closed = false,
    active = true,
    order = "volume24hr",
    ascending = false,
  } = options;

  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    closed: String(closed),
    active: String(active),
    order,
    ascending: String(ascending),
  });

  const response = await fetch(`${GAMMA_API_BASE}/markets?${params}`, {
    next: { revalidate: 60 }, // Cache for 60 seconds
  });

  if (!response.ok) {
    throw new Error(`Polymarket API error: ${response.status}`);
  }

  const markets = (await response.json()) as PolymarketMarket[];
  return markets.map(parseMarket);
}

/**
 * Fetch all active markets (handles pagination)
 */
export async function fetchAllActiveMarkets(): Promise<ParsedMarket[]> {
  const allMarkets: ParsedMarket[] = [];
  let offset = 0;
  const limit = 100;
  let hasMore = true;

  while (hasMore) {
    const markets = await fetchMarkets({
      limit,
      offset,
      closed: false,
      active: true,
    });

    allMarkets.push(...markets);

    if (markets.length < limit) {
      hasMore = false;
    } else {
      offset += limit;
    }

    // Safety limit to prevent infinite loops
    if (offset > 5000) break;
  }

  return allMarkets;
}

/**
 * Fetch a single market by slug
 */
export async function fetchMarketBySlug(
  slug: string
): Promise<ParsedMarket | null> {
  const response = await fetch(
    `${GAMMA_API_BASE}/markets?slug=${encodeURIComponent(slug)}&limit=1`,
    { next: { revalidate: 60 } }
  );

  if (!response.ok) {
    return null;
  }

  const markets = (await response.json()) as PolymarketMarket[];
  if (markets.length === 0) return null;

  return parseMarket(markets[0]);
}

/**
 * Fetch events (grouped markets)
 */
export async function fetchEvents(options: {
  limit?: number;
  offset?: number;
  closed?: boolean;
}): Promise<PolymarketEvent[]> {
  const { limit = 50, offset = 0, closed = false } = options;

  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    closed: String(closed),
    order: "id",
    ascending: "false",
  });

  const response = await fetch(`${GAMMA_API_BASE}/events?${params}`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`Polymarket Events API error: ${response.status}`);
  }

  return response.json();
}

/**
 * Filter markets by probability threshold
 * Returns markets where probability >= highThreshold OR probability <= lowThreshold
 */
export function filterExtremeMarkets(
  markets: ParsedMarket[],
  threshold: number = 0.9
): { yesConfirmed: ParsedMarket[]; noConfirmed: ParsedMarket[] } {
  const highThreshold = threshold; // e.g., 0.90
  const lowThreshold = 1 - threshold; // e.g., 0.10

  const yesConfirmed = markets.filter(
    (m) => m.probability >= highThreshold && m.isActive
  );
  
  const noConfirmed = markets.filter(
    (m) => m.probability <= lowThreshold && m.isActive
  );

  return { yesConfirmed, noConfirmed };
}
