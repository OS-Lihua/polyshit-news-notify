"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { Channel, Direction, PubStatus } from "@prisma/client"
import { revalidatePath } from "next/cache"

export async function getPublicationHistory(options?: {
  channel?: Channel
  status?: PubStatus
  limit?: number
  offset?: number
}) {
  const { channel, status, limit = 50, offset = 0 } = options ?? {}

  const where = {
    ...(channel && { channel }),
    ...(status && { status }),
  }

  const [publications, total] = await Promise.all([
    prisma.publication.findMany({
      where,
      include: { market: true },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.publication.count({ where }),
  ])

  return { publications, total, hasMore: offset + publications.length < total }
}

export async function getPublicationStats() {
  const [total, success, failed, pending] = await Promise.all([
    prisma.publication.count(),
    prisma.publication.count({ where: { status: PubStatus.SUCCESS } }),
    prisma.publication.count({ where: { status: PubStatus.FAILED } }),
    prisma.publication.count({ where: { status: PubStatus.PENDING } }),
  ])

  const byChannel = await prisma.publication.groupBy({
    by: ["channel"],
    _count: { id: true },
  })

  const last24h = await prisma.publication.count({
    where: {
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      status: PubStatus.SUCCESS,
    },
  })

  return {
    total,
    success,
    failed,
    pending,
    last24h,
    byChannel: byChannel.reduce((acc, c) => ({ ...acc, [c.channel]: c._count.id }), {} as Record<Channel, number>),
  }
}

export async function retryPublication(publicationId: string) {
  const session = await auth()
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized")
  }

  const publication = await prisma.publication.findUnique({
    where: { id: publicationId },
    include: { market: true },
  })

  if (!publication) {
    throw new Error("Publication not found")
  }

  if (publication.status !== PubStatus.FAILED) {
    throw new Error("Can only retry failed publications")
  }

  await prisma.publication.update({
    where: { id: publicationId },
    data: { status: PubStatus.PENDING, error: null },
  })

  revalidatePath("/admin/history")
  return { success: true }
}

export async function manualPublish(marketId: string, channels: Channel[]) {
  const session = await auth()
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized")
  }

  const market = await prisma.market.findUnique({
    where: { id: marketId },
  })

  if (!market) {
    throw new Error("Market not found")
  }

  const direction: Direction = market.probability >= 0.5 ? "YES" : "NO"

  const publications = await Promise.all(
    channels.map(channel =>
      prisma.publication.create({
        data: {
          marketId: market.id,
          channel,
          direction,
          status: PubStatus.PENDING,
        },
      })
    )
  )

  revalidatePath("/admin")
  revalidatePath("/admin/history")

  return { success: true, count: publications.length }
}
