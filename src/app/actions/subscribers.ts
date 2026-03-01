"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getSubscribers() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  return prisma.telegramSubscriber.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getSubscriberStats() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const [total, active, byType] = await Promise.all([
    prisma.telegramSubscriber.count(),
    prisma.telegramSubscriber.count({ where: { isActive: true } }),
    prisma.telegramSubscriber.groupBy({
      by: ["type"],
      _count: true,
      where: { isActive: true },
    }),
  ]);

  return {
    total,
    active,
    inactive: total - active,
    byType: byType.reduce(
      (acc, item) => {
        acc[item.type] = item._count;
        return acc;
      },
      {} as Record<string, number>
    ),
  };
}

export async function toggleSubscriberStatus(id: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const subscriber = await prisma.telegramSubscriber.findUnique({
    where: { id },
  });

  if (!subscriber) {
    throw new Error("Subscriber not found");
  }

  await prisma.telegramSubscriber.update({
    where: { id },
    data: { isActive: !subscriber.isActive },
  });

  revalidatePath("/admin/subscribers");
}

export async function deleteSubscriber(id: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  await prisma.telegramSubscriber.delete({
    where: { id },
  });

  revalidatePath("/admin/subscribers");
}
