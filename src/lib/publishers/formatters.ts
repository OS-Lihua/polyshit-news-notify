import type { Market, Language } from "@prisma/client";

function formatVolume(volume: number): string {
  if (volume >= 1_000_000) {
    return `$${(volume / 1_000_000).toFixed(1)}M`;
  }
  if (volume >= 1_000) {
    return `$${(volume / 1_000).toFixed(0)}K`;
  }
  return `$${volume.toFixed(0)}`;
}

function formatTimeLeft(endDate: Date | null, lang: Language): string {
  if (!endDate) return lang === "ZH" ? "待定" : "TBD";

  const now = new Date();
  const diff = endDate.getTime() - now.getTime();

  if (diff <= 0) return lang === "ZH" ? "已结束" : "Ended";

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (lang === "ZH") {
    if (days > 0) return `${days}天后结算`;
    if (hours > 0) return `${hours}小时后`;
    return "即将结算";
  } else {
    if (days > 0) return `${days}d left`;
    if (hours > 0) return `${hours}h left`;
    return "Soon";
  }
}

function getSourceEmoji(source: string): string {
  const emojis: Record<string, string> = {
    POLYMARKET: "🔮",
    KALSHI: "📊",
    OPINION: "💭",
  };
  return emojis[source] || "📈";
}

function getSourceName(source: string): string {
  const names: Record<string, string> = {
    POLYMARKET: "Polymarket",
    KALSHI: "Kalshi",
    OPINION: "Opinion",
  };
  return names[source] || source;
}

function createProgressBar(percent: number): string {
  const filled = Math.round(percent / 10);
  const empty = 10 - filled;
  return "█".repeat(filled) + "░".repeat(empty);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function formatTwitterMessage(
  market: Market,
  direction: "YES" | "NO"
): string {
  const prob = (market.probability * 100).toFixed(1);
  const vol = formatVolume(market.volume);

  if (direction === "YES") {
    return `🚨 市场共识

「${market.question}」

确定性 ${prob}% ｜ 押注 ${vol}

当这么多钱都在押同一个方向，你还会怀疑吗？`;
  } else {
    const noProb = (100 - market.probability * 100).toFixed(1);
    return `🚨 市场共识

「${market.question}」— 不会发生

确定性 ${noProb}% ｜ 押注 ${vol}

市场已经给出答案：这事儿黄了。`;
  }
}

export function formatTelegramMessage(
  market: Market,
  direction: "YES" | "NO",
  language: Language = "EN"
): string {
  const vol = formatVolume(market.volume);
  const timeLeft = formatTimeLeft(market.endDate, language);
  const sourceName = getSourceName(market.source);
  const sourceEmoji = getSourceEmoji(market.source);
  const sourceUrl = market.sourceUrl || "#";

  if (language === "ZH") {
    return formatTelegramMessageZH(market, direction, vol, timeLeft, sourceName, sourceEmoji, sourceUrl);
  }
  return formatTelegramMessageEN(market, direction, vol, timeLeft, sourceName, sourceEmoji, sourceUrl);
}

function formatTelegramMessageZH(
  market: Market,
  direction: "YES" | "NO",
  vol: string,
  timeLeft: string,
  sourceName: string,
  sourceEmoji: string,
  sourceUrl: string
): string {
  const isYes = direction === "YES";
  const prob = isYes
    ? market.probability * 100
    : 100 - market.probability * 100;
  const probPercent = prob.toFixed(1);
  const progressBar = createProgressBar(prob);

  const header = isYes ? "🔥 <b>新共识形成</b>" : "❄️ <b>新共识形成</b>";
  const outcome = isYes ? "" : " — <b>不会发生</b>";

  return `━━━━━━━━━━━━━━━━━━━━

${header}

┌─────────────────────┐
  ${escapeHtml(market.question)}${outcome}
└─────────────────────┘

📊 <b>确定性</b>
${progressBar}  <b>${probPercent}%</b>

💰 押注额：<b>${vol}</b>
⏰ 结算：${timeLeft}
${sourceEmoji} 来源：${sourceName}

━━━━━━━━━━━━━━━━━━━━

<a href="${sourceUrl}">👉 查看详情</a>`;
}

function formatTelegramMessageEN(
  market: Market,
  direction: "YES" | "NO",
  vol: string,
  timeLeft: string,
  sourceName: string,
  sourceEmoji: string,
  sourceUrl: string
): string {
  const isYes = direction === "YES";
  const prob = isYes
    ? market.probability * 100
    : 100 - market.probability * 100;
  const probPercent = prob.toFixed(1);
  const progressBar = createProgressBar(prob);

  const header = isYes ? "🔥 <b>New Consensus</b>" : "❄️ <b>New Consensus</b>";
  const outcome = isYes ? "" : " — <b>WON'T HAPPEN</b>";

  return `━━━━━━━━━━━━━━━━━━━━

${header}

┌─────────────────────┐
  ${escapeHtml(market.question)}${outcome}
└─────────────────────┘

📊 <b>Certainty</b>
${progressBar}  <b>${probPercent}%</b>

💰 Volume: <b>${vol}</b>
⏰ Settles: ${timeLeft}
${sourceEmoji} Source: ${sourceName}

━━━━━━━━━━━━━━━━━━━━

<a href="${sourceUrl}">👉 View Details</a>`;
}
