"use server"

import { prisma } from "@/lib/prisma"
import { Source, MarketState } from "@prisma/client"
import { revalidatePath } from "next/cache"

export type FilterSource = Source | "ALL"

// 服务启动时间 - 只显示这之后的数据
const SERVER_START_TIME = new Date()

export async function getMarkets(options?: {
  source?: FilterSource
  state?: MarketState | "ALL"
  limit?: number
  offset?: number
}) {
  const { source = "ALL", state = "ALL", limit = 50, offset = 0 } = options ?? {}

  const where = {
    ...(source !== "ALL" && { source }),
    ...(state !== "ALL" && { state }),
  }

  const [markets, total] = await Promise.all([
    prisma.market.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.market.count({ where }),
  ])

  return { markets, total, hasMore: offset + markets.length < total }
}

export async function getConfirmedMarkets(options?: {
  source?: FilterSource
  limit?: number
}) {
  const { source = "ALL", limit = 50 } = options ?? {}

  // 只获取服务启动后创建/更新的高确定性市场
  const where = {
    state: { in: [MarketState.YES_CONFIRMED, MarketState.NO_CONFIRMED] as MarketState[] },
    updatedAt: { gte: SERVER_START_TIME },
    ...(source !== "ALL" && { source }),
  }

  const markets = await prisma.market.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: limit,
  })

  return markets
}

export async function getRecentConfirmedMarkets(options?: {
  source?: FilterSource
  limit?: number
  since?: Date
}) {
  const { source = "ALL", limit = 50, since = SERVER_START_TIME } = options ?? {}

  const where = {
    state: { in: [MarketState.YES_CONFIRMED, MarketState.NO_CONFIRMED] as MarketState[] },
    updatedAt: { gte: since },
    ...(source !== "ALL" && { source }),
  }

  const markets = await prisma.market.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: limit,
  })

  return markets
}

export async function getMarketStats() {
  const [total, yesConfirmed, noConfirmed, pending] = await Promise.all([
    prisma.market.count(),
    prisma.market.count({ where: { state: MarketState.YES_CONFIRMED } }),
    prisma.market.count({ where: { state: MarketState.NO_CONFIRMED } }),
    prisma.market.count({ where: { state: MarketState.PENDING } }),
  ])

  const bySource = await prisma.market.groupBy({
    by: ["source"],
    _count: { id: true },
  })

  return {
    total,
    yesConfirmed,
    noConfirmed,
    pending,
    bySource: bySource.reduce((acc, s) => ({ ...acc, [s.source]: s._count.id }), {} as Record<Source, number>),
  }
}

export async function refreshMarkets() {
  revalidatePath("/")
  revalidatePath("/admin")
}

export async function getServerStartTime() {
  return SERVER_START_TIME
}
