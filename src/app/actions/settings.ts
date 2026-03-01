"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { revalidatePath } from "next/cache"

interface AppSettings {
  threshold: number
  twitterEnabled: boolean
  telegramEnabled: boolean
  autoPublish: boolean
}

const DEFAULT_SETTINGS: AppSettings = {
  threshold: 90,
  twitterEnabled: true,
  telegramEnabled: true,
  autoPublish: true,
}

export async function getSettings(): Promise<AppSettings> {
  const settings = await prisma.settings.findUnique({
    where: { key: "app" },
  })

  if (!settings) {
    return DEFAULT_SETTINGS
  }

  return settings.value as unknown as AppSettings
}

export async function updateSettings(newSettings: Partial<AppSettings>) {
  const session = await auth()
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized")
  }

  const current = await getSettings()
  const merged = { ...current, ...newSettings }

  await prisma.settings.upsert({
    where: { key: "app" },
    create: {
      key: "app",
      value: merged as object,
    },
    update: {
      value: merged as object,
    },
  })

  revalidatePath("/admin/settings")
  return merged
}

export async function getConnectionStatus() {
  const twitterConfigured = !!(process.env.TWITTER_API_KEY && process.env.TWITTER_API_SECRET)
  const telegramConfigured = !!process.env.TELEGRAM_BOT_TOKEN

  return {
    twitter: {
      configured: twitterConfigured,
      connected: false,
    },
    telegram: {
      configured: telegramConfigured,
      connected: false,
    },
  }
}

function generateToken(): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ0123456789"
  let token = ""
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return token
}

function getTelegramBotUsername(): string {
  return process.env.TELEGRAM_BOT_USERNAME || "polyshit_bot"
}

export async function getTelegramBindingStatus() {
  const session = await auth()
  if (!session?.user?.id) {
    return { linked: false, subscriber: null, deepLink: null }
  }

  const subscriber = await prisma.telegramSubscriber.findUnique({
    where: { userId: session.user.id },
    select: {
      chatId: true,
      username: true,
      firstName: true,
      threshold: true,
      sources: true,
    },
  })

  const existingCode = await prisma.telegramBindingCode.findUnique({
    where: { userId: session.user.id },
  })

  let deepLink: string | null = null
  if (existingCode && existingCode.expiresAt > new Date()) {
    const botUsername = getTelegramBotUsername()
    deepLink = `https://t.me/${botUsername}?start=bind_${existingCode.code}`
  }

  return {
    linked: !!subscriber,
    subscriber,
    deepLink,
  }
}

export async function generateTelegramDeepLink(): Promise<string> {
  const session = await auth()
  if (!session?.user?.id) {
    throw new Error("Unauthorized")
  }

  const alreadyLinked = await prisma.telegramSubscriber.findUnique({
    where: { userId: session.user.id },
  })

  if (alreadyLinked) {
    throw new Error("Already linked to a Telegram account")
  }

  await prisma.telegramBindingCode.deleteMany({
    where: { userId: session.user.id },
  })

  const token = generateToken()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

  await prisma.telegramBindingCode.create({
    data: {
      code: token,
      userId: session.user.id,
      expiresAt,
    },
  })

  const botUsername = getTelegramBotUsername()
  const deepLink = `https://t.me/${botUsername}?start=bind_${token}`

  revalidatePath("/admin/settings")
  return deepLink
}

export async function unlinkTelegram() {
  const session = await auth()
  if (!session?.user?.id) {
    throw new Error("Unauthorized")
  }

  await prisma.telegramSubscriber.updateMany({
    where: { userId: session.user.id },
    data: { userId: null },
  })

  revalidatePath("/admin/settings")
}

export async function updateUserPreferences(data: {
  threshold?: number
  sources?: ("POLYMARKET" | "KALSHI" | "OPINION")[]
}) {
  const session = await auth()
  if (!session?.user?.id) {
    throw new Error("Unauthorized")
  }

  const subscriber = await prisma.telegramSubscriber.findUnique({
    where: { userId: session.user.id },
  })

  if (!subscriber) {
    throw new Error("No linked Telegram account")
  }

  await prisma.telegramSubscriber.update({
    where: { id: subscriber.id },
    data: {
      threshold: data.threshold !== undefined ? data.threshold / 100 : undefined,
      sources: data.sources,
    },
  })

  revalidatePath("/admin/settings")
}
