// Polymarket API Types

export interface PolymarketMarket {
  id: string;
  question: string;
  slug: string;
  conditionId: string;
  description?: string;
  
  // Probability/Odds
  outcomePrices: string; // JSON string like "[0.65, 0.35]"
  outcomes: string; // JSON string like '["Yes", "No"]'
  
  // Metadata
  image?: string;
  icon?: string;
  
  // Volume & Liquidity
  volume: string; // Total volume in USD
  volume24hr: string; // 24hr volume
  liquidityNum: number;
  
  // Status
  closed: boolean;
  archived: boolean;
  active: boolean;
  
  // Tokens for CLOB trading
  clobTokenIds: string; // JSON string with token IDs
  
  // Timing
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  
  // Category
  tags?: Array<{ id: string; slug: string; label: string }>;
  
  // Resolution
  resolutionSource?: string;
  enableOrderBook?: boolean;
}

export interface PolymarketEvent {
  id: string;
  slug: string;
  title: string;
  description?: string;
  markets: PolymarketMarket[];
  closed: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ParsedMarket {
  id: string;
  question: string;
  slug: string;
  conditionId: string;
  description?: string;
  
  // Parsed probability (0.0 - 1.0)
  probability: number;
  outcomes: string[];
  
  // Metadata
  imageUrl?: string;
  volume: number;
  volume24hr: number;
  liquidity: number;
  
  // Status
  isActive: boolean;
  isClosed: boolean;
  
  // Timing
  endDate?: Date;
  
  // Source URL
  sourceUrl: string;
}

export interface FetchMarketsOptions {
  limit?: number;
  offset?: number;
  closed?: boolean;
  active?: boolean;
  order?: "id" | "volume" | "volume24hr" | "createdAt" | "updatedAt";
  ascending?: boolean;
}
