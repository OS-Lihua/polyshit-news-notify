import { Bot } from "grammy";
import type { Market } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatTelegramMessage } from "./formatters";

function getTelegramBot(): Bot | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    console.warn("Telegram bot token not configured");
    return null;
  }

  return new Bot(token);
}

function isBotBlockedError(error: unknown): boolean {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return (
      msg.includes("blocked") ||
      msg.includes("deactivated") ||
      msg.includes("chat not found") ||
      msg.includes("bot was kicked") ||
      msg.includes("forbidden")
    );
  }
  return false;
}

export async function sendTelegramMessage(
  market: Market,
  direction: "YES" | "NO"
): Promise<{ success: boolean; messageId?: number; error?: string }> {
  const bot = getTelegramBot();

  if (!bot) {
    return { success: false, error: "Telegram bot not configured" };
  }

  const subscribers = await prisma.telegramSubscriber.findMany({
    where: { isActive: true },
  });

  if (subscribers.length === 0) {
    return { success: false, error: "No active subscribers" };
  }

  const filteredSubscribers = subscribers.filter((sub) => {
    if (!sub.sources.includes(market.source)) {
      return false;
    }

    const probability = market.probability;
    const threshold = sub.threshold;

    if (direction === "YES" && probability >= threshold) {
      return true;
    }
    if (direction === "NO" && probability <= (1 - threshold)) {
      return true;
    }

    return false;
  });

  if (filteredSubscribers.length === 0) {
    return { success: true, messageId: undefined };
  }

  let successCount = 0;
  let lastMessageId: number | undefined;
  const errors: string[] = [];

  for (const subscriber of filteredSubscribers) {
    try {
      const message = formatTelegramMessage(market, direction, subscriber.language);
      const result = await bot.api.sendMessage(subscriber.chatId, message, {
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
      });

      successCount++;
      lastMessageId = result.message_id;
      console.log(`Telegram message sent to ${subscriber.chatId}: ${result.message_id}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      console.error(`Failed to send to ${subscriber.chatId}:`, errorMessage);

      if (isBotBlockedError(error)) {
        await prisma.telegramSubscriber.update({
          where: { id: subscriber.id },
          data: { isActive: false },
        });
        console.log(`Marked subscriber ${subscriber.chatId} as inactive`);
      }

      if (errorMessage.includes("429") || errorMessage.includes("Too Many Requests")) {
        errors.push(`Rate limit for ${subscriber.chatId}`);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } else {
        errors.push(`${subscriber.chatId}: ${errorMessage}`);
      }
    }
  }

  if (successCount > 0) {
    console.log(`Telegram broadcast: ${successCount}/${filteredSubscribers.length} successful`);
    return { success: true, messageId: lastMessageId };
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join("; ") };
  }

  return { success: true };
}

export async function checkTelegramConnection(): Promise<boolean> {
  const bot = getTelegramBot();
  if (!bot) return false;

  try {
    await bot.api.getMe();
    return true;
  } catch {
    return false;
  }
}

export async function getTelegramBotInfo(): Promise<{
  username?: string;
  firstName?: string;
} | null> {
  const bot = getTelegramBot();
  if (!bot) return null;

  try {
    const me = await bot.api.getMe();
    return {
      username: me.username,
      firstName: me.first_name,
    };
  } catch {
    return null;
  }
}

export async function getSubscriberCount(): Promise<number> {
  return prisma.telegramSubscriber.count({
    where: { isActive: true },
  });
}
