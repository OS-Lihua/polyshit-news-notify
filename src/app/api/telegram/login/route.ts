import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import {
  verifyTelegramLogin,
  isTelegramLoginEnabled,
  type TelegramLoginData,
} from "@/lib/telegram-login";

export async function POST(request: NextRequest) {
  if (!isTelegramLoginEnabled()) {
    return NextResponse.json(
      { error: "Telegram login is not enabled" },
      { status: 400 }
    );
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data: TelegramLoginData = await request.json();

    if (!verifyTelegramLogin(data)) {
      return NextResponse.json(
        { error: "Invalid Telegram login data" },
        { status: 400 }
      );
    }

    const chatId = data.id.toString();

    const existingSubscriber = await prisma.telegramSubscriber.findUnique({
      where: { chatId },
    });

    if (existingSubscriber?.userId && existingSubscriber.userId !== session.user.id) {
      return NextResponse.json(
        { error: "This Telegram account is already linked to another user" },
        { status: 400 }
      );
    }

    await prisma.telegramSubscriber.upsert({
      where: { chatId },
      create: {
        chatId,
        type: "PRIVATE",
        username: data.username,
        firstName: data.first_name,
        isActive: true,
        userId: session.user.id,
      },
      update: {
        username: data.username,
        firstName: data.first_name,
        userId: session.user.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Telegram login error:", error);
    return NextResponse.json(
      { error: "Failed to process Telegram login" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    enabled: isTelegramLoginEnabled(),
  });
}
