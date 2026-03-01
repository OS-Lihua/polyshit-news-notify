import { prisma } from "@/lib/prisma"
import type { Market } from "@prisma/client"

const GAMMA_API_BASE = "https://gamma-api.polymarket.com"
const DEFAULT_THRESHOLD = 0.90

interface PolymarketMarket {
  id: string
  question: string
  slug: string
  conditionId: string
  description: string
  outcomes: string
  outcomePrices: string
  volume: string
  liquidityNum: number
  image?: string
  icon?: string
  endDate?: string
  active: boolean
  closed: boolean
}

/**
 * 实时从 Polymarket 获取高概率市场并返回
 * 不存数据库，直接返回实时数据
 */
export async function syncAndGetMarkets(): Promise<Market[]> {
  try {
    // 获取活跃市场，按24小时交易量排序
    const response = await fetch(
      `${GAMMA_API_BASE}/markets?limit=100&closed=false&active=true&order=volume24hr&ascending=false`,
      { 
        next: { revalidate: 30 }, // 30秒缓存
        headers: { "Accept": "application/json" }
      }
    )

    if (!response.ok) {
      console.error("Polymarket API error:", response.status)
      return []
    }

    const rawMarkets = await response.json() as PolymarketMarket[]
    
    // 过滤高概率市场 (≥90% YES 或 ≤10% YES 即 ≥90% NO)
    const confirmedMarkets: Market[] = []
    
    for (const raw of rawMarkets) {
      const probability = parseProbability(raw.outcomePrices)
      
      if (probability >= DEFAULT_THRESHOLD || probability <= (1 - DEFAULT_THRESHOLD)) {
        const state = probability >= DEFAULT_THRESHOLD ? "YES_CONFIRMED" : "NO_CONFIRMED"
        
        confirmedMarkets.push({
          id: raw.id,
          source: "POLYMARKET",
          sourceId: raw.id,
          conditionId: raw.conditionId || null,
          question: raw.question,
          description: raw.description || null,
          slug: raw.slug,
          probability,
          state,
          imageUrl: raw.image || raw.icon || null,
          volume: parseFloat(raw.volume || "0"),
          liquidity: raw.liquidityNum || 0,
          endDate: raw.endDate ? new Date(raw.endDate) : null,
          sourceUrl: `https://polymarket.com/event/${raw.slug}`,
          yesPublished: false,
          noPublished: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as Market)
      }
    }

    return confirmedMarkets
  } catch (error) {
    console.error("Failed to fetch markets:", error)
    return []
  }
}

function parseProbability(outcomePrices: string): number {
  try {
    const prices = JSON.parse(outcomePrices || "[]") as (string | number)[]
    if (prices.length > 0) {
      const price = prices[0]
      return typeof price === "string" ? parseFloat(price) : price
    }
  } catch {
    // ignore
  }
  return 0.5
}

/**
 * 同步并保存到数据库（用于后台任务）
 */
export async function syncAndSaveMarkets() {
  const markets = await syncAndGetMarkets()
  
  for (const market of markets) {
    await prisma.market.upsert({
      where: {
        source_sourceId: {
          source: "POLYMARKET",
          sourceId: market.sourceId,
        },
      },
      update: {
        probability: market.probability,
        state: market.state,
        volume: market.volume,
        liquidity: market.liquidity,
        updatedAt: new Date(),
      },
      create: market,
    })
  }

  return markets.length
}
