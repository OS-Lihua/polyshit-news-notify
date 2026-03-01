import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ChatType, Source, Language } from "@prisma/client";

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  callback_query?: CallbackQuery;
  my_chat_member?: ChatMemberUpdate;
}

interface TelegramMessage {
  message_id: number;
  from?: TelegramUser;
  chat: TelegramChat;
  text?: string;
}

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
}

interface TelegramChat {
  id: number;
  type: "private" | "group" | "supergroup" | "channel";
  title?: string;
  username?: string;
  first_name?: string;
}

interface CallbackQuery {
  id: string;
  from: TelegramUser;
  message?: {
    message_id: number;
    chat: TelegramChat;
  };
  data?: string;
}

interface ChatMemberUpdate {
  chat: TelegramChat;
  from: TelegramUser;
  new_chat_member: {
    user: TelegramUser;
    status: "member" | "administrator" | "left" | "kicked";
  };
}

interface InlineKeyboardButton {
  text: string;
  callback_data?: string;
}

function mapChatType(type: TelegramChat["type"]): ChatType {
  const mapping: Record<TelegramChat["type"], ChatType> = {
    private: "PRIVATE",
    group: "GROUP",
    supergroup: "SUPERGROUP",
    channel: "CHANNEL",
  };
  return mapping[type];
}

const BOT_TOKEN = () => process.env.TELEGRAM_BOT_TOKEN;

async function sendMessage(
  chatId: number,
  text: string,
  replyMarkup?: { inline_keyboard: InlineKeyboardButton[][] }
) {
  const token = BOT_TOKEN();
  if (!token) return;

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      reply_markup: replyMarkup,
    }),
  });
}

async function editMessage(
  chatId: number,
  messageId: number,
  text: string,
  replyMarkup?: { inline_keyboard: InlineKeyboardButton[][] }
) {
  const token = BOT_TOKEN();
  if (!token) return;

  await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      message_id: messageId,
      text,
      parse_mode: "HTML",
      reply_markup: replyMarkup,
    }),
  });
}

async function answerCallbackQuery(callbackQueryId: string, text?: string) {
  const token = BOT_TOKEN();
  if (!token) return;

  await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      callback_query_id: callbackQueryId,
      text,
    }),
  });
}

async function deleteMessage(chatId: number, messageId: number) {
  const token = BOT_TOKEN();
  if (!token) return;

  await fetch(`https://api.telegram.org/bot${token}/deleteMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      message_id: messageId,
    }),
  });
}

const t = {
  EN: {
    welcome: (name: string) =>
      `Hey ${name}! You're now subscribed to prediction market alerts.\n\n` +
      `You'll receive notifications when markets reach high certainty.\n\n` +
      `<b>Commands:</b>\n` +
      `/settings - Configure preferences\n` +
      `/language - Change language\n` +
      `/stop - Unsubscribe`,
    linkedSuccess: (name: string) =>
      `Successfully linked to <b>${name}</b>!\n\n` +
      `Your settings will now sync with your website account.\n\n` +
      `Use /settings to configure your preferences.`,
    invalidLink: "Invalid or expired link. Please generate a new one from the website.",
    expiredLink: "This link has expired. Please generate a new one from the website.",
    unsubscribed: "You've been unsubscribed. Use /start to subscribe again.",
    help:
      `<b>PolyShit News Bot</b>\n\n` +
      `Get notified when prediction markets reach high certainty.\n\n` +
      `<b>Commands:</b>\n` +
      `/start - Subscribe to alerts\n` +
      `/stop - Unsubscribe\n` +
      `/settings - Configure preferences\n` +
      `/language - Change language\n` +
      `/threshold [50-99] - Set threshold\n` +
      `/source - Select market sources\n` +
      `/help - Show this message\n\n` +
      `<b>How it works:</b>\n` +
      `You'll receive alerts when markets cross your threshold (default 90%).`,
    settings: (threshold: number, sources: string, linked: string, lang: string) =>
      `<b>⚙️ Your Settings</b>\n\n` +
      `📊 Threshold: <b>${threshold}%</b>\n` +
      `🔮 Sources: <b>${sources}</b>\n` +
      `🌐 Language: <b>${lang}</b>\n` +
      `🔗 Account: <b>${linked}</b>\n\n` +
      `Tap a button to change:`,
    thresholdTitle: "<b>📊 Set Probability Threshold</b>",
    thresholdCurrent: (percent: number) => `Current: <b>${percent}%</b>`,
    thresholdDesc: "You'll receive alerts for markets with probability ≥ this threshold.",
    sourceTitle: "<b>🔮 Select Market Sources</b>",
    sourceDesc: "Tap to toggle sources on/off:",
    languageTitle: "<b>🌐 Select Language</b>",
    languageDesc: "Choose your preferred language:",
    back: "« Back",
    close: "Close",
    selectAll: "Select All",
    clearAll: "Clear All",
    linkedAccount: "Linked",
    notLinked: "Not linked",
    all: "All",
    none: "None",
    thresholdSet: (percent: number) => `Threshold set to ${percent}%`,
    languageSet: "Language set to English",
    invalidThreshold: "Invalid threshold. Please use a number between 50 and 99.",
    bindInstructions:
      `<b>Link Website Account</b>\n\n` +
      `To link your Telegram to your website account:\n\n` +
      `1. Log in to the website\n` +
      `2. Go to Settings → Telegram\n` +
      `3. Click "Generate Link"\n` +
      `4. Or send: <code>/bind YOUR_CODE</code>`,
    invalidCode: "Invalid code. Please check and try again.",
    expiredCode: "This code has expired. Please generate a new one.",
    startFirst: "Please /start first",
    allSourcesSelected: "All sources selected",
    allSourcesCleared: "All sources cleared",
  },
  ZH: {
    welcome: (name: string) =>
      `你好 ${name}！你已成功订阅预测市场提醒。\n\n` +
      `当市场达到高确定性时，你会收到通知。\n\n` +
      `<b>命令:</b>\n` +
      `/settings - 设置偏好\n` +
      `/language - 切换语言\n` +
      `/stop - 取消订阅`,
    linkedSuccess: (name: string) =>
      `成功绑定到 <b>${name}</b>!\n\n` +
      `你的设置将与网站账户同步。\n\n` +
      `使用 /settings 配置你的偏好。`,
    invalidLink: "无效或已过期的链接，请从网站重新生成。",
    expiredLink: "此链接已过期，请重新生成。",
    unsubscribed: "你已取消订阅，发送 /start 重新订阅。",
    help:
      `<b>PolyShit 新闻机器人</b>\n\n` +
      `当预测市场达到高确定性时获得通知。\n\n` +
      `<b>命令:</b>\n` +
      `/start - 订阅提醒\n` +
      `/stop - 取消订阅\n` +
      `/settings - 设置偏好\n` +
      `/language - 切换语言\n` +
      `/threshold [50-99] - 设置阈值\n` +
      `/source - 选择市场来源\n` +
      `/help - 显示帮助\n\n` +
      `<b>工作原理:</b>\n` +
      `当市场概率跨过阈值（默认90%）时，你会收到提醒。`,
    settings: (threshold: number, sources: string, linked: string, lang: string) =>
      `<b>⚙️ 你的设置</b>\n\n` +
      `📊 阈值: <b>${threshold}%</b>\n` +
      `🔮 来源: <b>${sources}</b>\n` +
      `🌐 语言: <b>${lang}</b>\n` +
      `🔗 账户: <b>${linked}</b>\n\n` +
      `点击按钮修改:`,
    thresholdTitle: "<b>📊 设置概率阈值</b>",
    thresholdCurrent: (percent: number) => `当前: <b>${percent}%</b>`,
    thresholdDesc: "只有概率 ≥ 此阈值的市场才会收到提醒。",
    sourceTitle: "<b>🔮 选择市场来源</b>",
    sourceDesc: "点击开关来源:",
    languageTitle: "<b>🌐 选择语言</b>",
    languageDesc: "选择你的首选语言:",
    back: "« 返回",
    close: "关闭",
    selectAll: "全选",
    clearAll: "清空",
    linkedAccount: "已绑定",
    notLinked: "未绑定",
    all: "全部",
    none: "无",
    thresholdSet: (percent: number) => `阈值已设置为 ${percent}%`,
    languageSet: "语言已切换为中文",
    invalidThreshold: "无效阈值，请输入 50-99 之间的数字。",
    bindInstructions:
      `<b>绑定网站账户</b>\n\n` +
      `绑定 Telegram 到网站账户:\n\n` +
      `1. 登录网站\n` +
      `2. 进入 设置 → Telegram\n` +
      `3. 点击 "生成链接"\n` +
      `4. 或发送: <code>/bind 验证码</code>`,
    invalidCode: "无效验证码，请检查后重试。",
    expiredCode: "验证码已过期，请重新生成。",
    startFirst: "请先发送 /start",
    allSourcesSelected: "已选择所有来源",
    allSourcesCleared: "已清空所有来源",
  },
};

function getText(lang: Language) {
  return t[lang] || t.EN;
}

function getLangDisplay(lang: Language): string {
  return lang === "ZH" ? "中文" : "English";
}

async function getOrCreateSubscriber(chatId: string, chat: TelegramChat, from?: TelegramUser) {
  return prisma.telegramSubscriber.upsert({
    where: { chatId },
    create: {
      chatId,
      type: mapChatType(chat.type),
      title: chat.title,
      username: chat.username || from?.username,
      firstName: chat.first_name || from?.first_name,
      isActive: true,
    },
    update: {},
  });
}

async function handleStart(chat: TelegramChat, from?: TelegramUser, payload?: string) {
  const chatId = chat.id.toString();

  const subscriber = await prisma.telegramSubscriber.upsert({
    where: { chatId },
    create: {
      chatId,
      type: mapChatType(chat.type),
      title: chat.title,
      username: chat.username || from?.username,
      firstName: chat.first_name || from?.first_name,
      isActive: true,
    },
    update: {
      isActive: true,
      title: chat.title,
      username: chat.username || from?.username,
      firstName: chat.first_name || from?.first_name,
    },
  });

  if (payload?.startsWith("bind_")) {
    const token = payload.replace("bind_", "");
    await handleDeepLinkBind(chat, token, from, subscriber.language);
    return;
  }

  const name = chat.first_name || from?.first_name || "there";
  const txt = getText(subscriber.language);
  await sendMessage(chat.id, txt.welcome(name));
}

async function handleDeepLinkBind(chat: TelegramChat, token: string, from: TelegramUser | undefined, lang: Language) {
  const chatId = chat.id.toString();
  const txt = getText(lang);

  const bindingCode = await prisma.telegramBindingCode.findUnique({
    where: { code: token },
    include: { user: true },
  });

  if (!bindingCode) {
    await sendMessage(chat.id, txt.invalidLink);
    return;
  }

  if (bindingCode.expiresAt < new Date()) {
    await prisma.telegramBindingCode.delete({ where: { id: bindingCode.id } });
    await sendMessage(chat.id, txt.expiredLink);
    return;
  }

  await getOrCreateSubscriber(chatId, chat, from);

  await prisma.telegramSubscriber.update({
    where: { chatId },
    data: { userId: bindingCode.userId },
  });

  await prisma.telegramBindingCode.delete({ where: { id: bindingCode.id } });

  await sendMessage(chat.id, txt.linkedSuccess(bindingCode.user.name || bindingCode.user.email || "User"));
}

async function handleStop(chat: TelegramChat) {
  const chatId = chat.id.toString();
  const subscriber = await prisma.telegramSubscriber.findUnique({ where: { chatId } });
  const txt = getText(subscriber?.language || "EN");

  await prisma.telegramSubscriber.updateMany({
    where: { chatId },
    data: { isActive: false },
  });

  await sendMessage(chat.id, txt.unsubscribed);
}

async function handleHelp(chat: TelegramChat) {
  const chatId = chat.id.toString();
  const subscriber = await prisma.telegramSubscriber.findUnique({ where: { chatId } });
  const txt = getText(subscriber?.language || "EN");
  await sendMessage(chat.id, txt.help);
}

async function handleSettings(chat: TelegramChat, from?: TelegramUser) {
  const chatId = chat.id.toString();
  const subscriber = await getOrCreateSubscriber(chatId, chat, from);
  const txt = getText(subscriber.language);

  const thresholdPercent = Math.round(subscriber.threshold * 100);
  const sources = subscriber.sources.length === 3 ? txt.all : subscriber.sources.join(", ") || txt.none;
  const linkedStatus = subscriber.userId ? txt.linkedAccount : txt.notLinked;
  const langDisplay = getLangDisplay(subscriber.language);

  await sendMessage(
    chat.id,
    txt.settings(thresholdPercent, sources, linkedStatus, langDisplay),
    {
      inline_keyboard: [
        [{ text: `📊 ${thresholdPercent}%`, callback_data: "menu_threshold" }],
        [{ text: `🔮 ${sources}`, callback_data: "menu_source" }],
        [{ text: `🌐 ${langDisplay}`, callback_data: "menu_language" }],
        [{ text: txt.close, callback_data: "close" }],
      ],
    }
  );
}

async function handleLanguageCommand(chat: TelegramChat, from?: TelegramUser) {
  const chatId = chat.id.toString();
  const subscriber = await getOrCreateSubscriber(chatId, chat, from);
  const txt = getText(subscriber.language);

  await sendMessage(
    chat.id,
    `${txt.languageTitle}\n\n${txt.languageDesc}`,
    {
      inline_keyboard: [
        [
          { text: subscriber.language === "EN" ? "English ✓" : "English", callback_data: "lang_EN" },
          { text: subscriber.language === "ZH" ? "中文 ✓" : "中文", callback_data: "lang_ZH" },
        ],
        [{ text: txt.back, callback_data: "menu_settings" }],
      ],
    }
  );
}

async function handleThresholdCommand(chat: TelegramChat, args: string, from?: TelegramUser) {
  const chatId = chat.id.toString();
  const subscriber = await getOrCreateSubscriber(chatId, chat, from);
  const txt = getText(subscriber.language);

  if (!args) {
    const currentPercent = Math.round(subscriber.threshold * 100);

    await sendMessage(
      chat.id,
      `${txt.thresholdTitle}\n\n${txt.thresholdCurrent(currentPercent)}\n\n${txt.thresholdDesc}`,
      {
        inline_keyboard: [
          [
            { text: currentPercent === 80 ? "80% ✓" : "80%", callback_data: "threshold_80" },
            { text: currentPercent === 85 ? "85% ✓" : "85%", callback_data: "threshold_85" },
            { text: currentPercent === 90 ? "90% ✓" : "90%", callback_data: "threshold_90" },
          ],
          [
            { text: currentPercent === 95 ? "95% ✓" : "95%", callback_data: "threshold_95" },
            { text: currentPercent === 99 ? "99% ✓" : "99%", callback_data: "threshold_99" },
          ],
          [{ text: txt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  const percent = parseInt(args, 10);
  if (isNaN(percent) || percent < 50 || percent > 99) {
    await sendMessage(chat.id, txt.invalidThreshold);
    return;
  }

  await prisma.telegramSubscriber.update({
    where: { chatId },
    data: { threshold: percent / 100 },
  });

  await sendMessage(chat.id, txt.thresholdSet(percent));
}

async function handleSourceCommand(chat: TelegramChat, from?: TelegramUser) {
  const chatId = chat.id.toString();
  const subscriber = await getOrCreateSubscriber(chatId, chat, from);
  const txt = getText(subscriber.language);
  const currentSources = subscriber.sources;

  const makeButton = (source: Source, label: string) => ({
    text: `${currentSources.includes(source) ? "✅" : "⬜"} ${label}`,
    callback_data: `source_toggle_${source}`,
  });

  await sendMessage(
    chat.id,
    `${txt.sourceTitle}\n\n${txt.sourceDesc}`,
    {
      inline_keyboard: [
        [makeButton("POLYMARKET", "Polymarket")],
        [makeButton("KALSHI", "Kalshi")],
        [makeButton("OPINION", "Opinion")],
        [
          { text: txt.selectAll, callback_data: "source_all" },
          { text: txt.clearAll, callback_data: "source_none" },
        ],
        [{ text: txt.back, callback_data: "menu_settings" }],
      ],
    }
  );
}

async function handleBindCommand(chat: TelegramChat, code: string, from?: TelegramUser) {
  const chatId = chat.id.toString();
  const subscriber = await getOrCreateSubscriber(chatId, chat, from);
  const txt = getText(subscriber.language);

  if (!code) {
    await sendMessage(chat.id, txt.bindInstructions);
    return;
  }

  const bindingCode = await prisma.telegramBindingCode.findUnique({
    where: { code: code.toUpperCase() },
    include: { user: true },
  });

  if (!bindingCode) {
    await sendMessage(chat.id, txt.invalidCode);
    return;
  }

  if (bindingCode.expiresAt < new Date()) {
    await prisma.telegramBindingCode.delete({ where: { id: bindingCode.id } });
    await sendMessage(chat.id, txt.expiredCode);
    return;
  }

  await prisma.telegramSubscriber.update({
    where: { chatId },
    data: { userId: bindingCode.userId },
  });

  await prisma.telegramBindingCode.delete({ where: { id: bindingCode.id } });

  await sendMessage(chat.id, txt.linkedSuccess(bindingCode.user.name || bindingCode.user.email || "User"));
}

async function handleCallbackQuery(query: CallbackQuery) {
  const { id: queryId, message, data } = query;
  if (!message || !data) {
    await answerCallbackQuery(queryId);
    return;
  }

  const chatId = message.chat.id.toString();
  const subscriber = await prisma.telegramSubscriber.findUnique({ where: { chatId } });

  if (!subscriber) {
    const txt = getText("EN");
    await answerCallbackQuery(queryId, txt.startFirst);
    return;
  }

  const txt = getText(subscriber.language);

  if (data === "close") {
    await answerCallbackQuery(queryId);
    await deleteMessage(message.chat.id, message.message_id);
    return;
  }

  if (data === "menu_settings") {
    await answerCallbackQuery(queryId);
    const thresholdPercent = Math.round(subscriber.threshold * 100);
    const sources = subscriber.sources.length === 3 ? txt.all : subscriber.sources.join(", ") || txt.none;
    const linkedStatus = subscriber.userId ? txt.linkedAccount : txt.notLinked;
    const langDisplay = getLangDisplay(subscriber.language);

    await editMessage(
      message.chat.id,
      message.message_id,
      txt.settings(thresholdPercent, sources, linkedStatus, langDisplay),
      {
        inline_keyboard: [
          [{ text: `📊 ${thresholdPercent}%`, callback_data: "menu_threshold" }],
          [{ text: `🔮 ${sources}`, callback_data: "menu_source" }],
          [{ text: `🌐 ${langDisplay}`, callback_data: "menu_language" }],
          [{ text: txt.close, callback_data: "close" }],
        ],
      }
    );
    return;
  }

  if (data === "menu_threshold") {
    await answerCallbackQuery(queryId);
    const currentPercent = Math.round(subscriber.threshold * 100);

    await editMessage(
      message.chat.id,
      message.message_id,
      `${txt.thresholdTitle}\n\n${txt.thresholdCurrent(currentPercent)}\n\n${txt.thresholdDesc}`,
      {
        inline_keyboard: [
          [
            { text: currentPercent === 80 ? "80% ✓" : "80%", callback_data: "threshold_80" },
            { text: currentPercent === 85 ? "85% ✓" : "85%", callback_data: "threshold_85" },
            { text: currentPercent === 90 ? "90% ✓" : "90%", callback_data: "threshold_90" },
          ],
          [
            { text: currentPercent === 95 ? "95% ✓" : "95%", callback_data: "threshold_95" },
            { text: currentPercent === 99 ? "99% ✓" : "99%", callback_data: "threshold_99" },
          ],
          [{ text: txt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  if (data.startsWith("threshold_")) {
    const percent = parseInt(data.replace("threshold_", ""), 10);
    await prisma.telegramSubscriber.update({
      where: { chatId },
      data: { threshold: percent / 100 },
    });
    await answerCallbackQuery(queryId, txt.thresholdSet(percent));

    const newTxt = getText(subscriber.language);
    await editMessage(
      message.chat.id,
      message.message_id,
      `${newTxt.thresholdTitle}\n\n${newTxt.thresholdCurrent(percent)}\n\n${newTxt.thresholdDesc}`,
      {
        inline_keyboard: [
          [
            { text: percent === 80 ? "80% ✓" : "80%", callback_data: "threshold_80" },
            { text: percent === 85 ? "85% ✓" : "85%", callback_data: "threshold_85" },
            { text: percent === 90 ? "90% ✓" : "90%", callback_data: "threshold_90" },
          ],
          [
            { text: percent === 95 ? "95% ✓" : "95%", callback_data: "threshold_95" },
            { text: percent === 99 ? "99% ✓" : "99%", callback_data: "threshold_99" },
          ],
          [{ text: newTxt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  if (data === "menu_source") {
    await answerCallbackQuery(queryId);
    const currentSources = subscriber.sources;

    const makeButton = (source: Source, label: string) => ({
      text: `${currentSources.includes(source) ? "✅" : "⬜"} ${label}`,
      callback_data: `source_toggle_${source}`,
    });

    await editMessage(
      message.chat.id,
      message.message_id,
      `${txt.sourceTitle}\n\n${txt.sourceDesc}`,
      {
        inline_keyboard: [
          [makeButton("POLYMARKET", "Polymarket")],
          [makeButton("KALSHI", "Kalshi")],
          [makeButton("OPINION", "Opinion")],
          [
            { text: txt.selectAll, callback_data: "source_all" },
            { text: txt.clearAll, callback_data: "source_none" },
          ],
          [{ text: txt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  if (data.startsWith("source_toggle_")) {
    const source = data.replace("source_toggle_", "") as Source;
    const currentSources = subscriber.sources;
    const newSources = currentSources.includes(source)
      ? currentSources.filter((s) => s !== source)
      : [...currentSources, source];

    await prisma.telegramSubscriber.update({
      where: { chatId },
      data: { sources: newSources },
    });

    await answerCallbackQuery(queryId);

    const makeButton = (s: Source, label: string) => ({
      text: `${newSources.includes(s) ? "✅" : "⬜"} ${label}`,
      callback_data: `source_toggle_${s}`,
    });

    await editMessage(
      message.chat.id,
      message.message_id,
      `${txt.sourceTitle}\n\n${txt.sourceDesc}`,
      {
        inline_keyboard: [
          [makeButton("POLYMARKET", "Polymarket")],
          [makeButton("KALSHI", "Kalshi")],
          [makeButton("OPINION", "Opinion")],
          [
            { text: txt.selectAll, callback_data: "source_all" },
            { text: txt.clearAll, callback_data: "source_none" },
          ],
          [{ text: txt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  if (data === "source_all") {
    const allSources: Source[] = ["POLYMARKET", "KALSHI", "OPINION"];
    await prisma.telegramSubscriber.update({
      where: { chatId },
      data: { sources: allSources },
    });
    await answerCallbackQuery(queryId, txt.allSourcesSelected);

    const makeButton = (s: Source, label: string) => ({
      text: `✅ ${label}`,
      callback_data: `source_toggle_${s}`,
    });

    await editMessage(
      message.chat.id,
      message.message_id,
      `${txt.sourceTitle}\n\n${txt.sourceDesc}`,
      {
        inline_keyboard: [
          [makeButton("POLYMARKET", "Polymarket")],
          [makeButton("KALSHI", "Kalshi")],
          [makeButton("OPINION", "Opinion")],
          [
            { text: txt.selectAll, callback_data: "source_all" },
            { text: txt.clearAll, callback_data: "source_none" },
          ],
          [{ text: txt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  if (data === "source_none") {
    await prisma.telegramSubscriber.update({
      where: { chatId },
      data: { sources: [] },
    });
    await answerCallbackQuery(queryId, txt.allSourcesCleared);

    const makeButton = (s: Source, label: string) => ({
      text: `⬜ ${label}`,
      callback_data: `source_toggle_${s}`,
    });

    await editMessage(
      message.chat.id,
      message.message_id,
      `${txt.sourceTitle}\n\n${txt.sourceDesc}`,
      {
        inline_keyboard: [
          [makeButton("POLYMARKET", "Polymarket")],
          [makeButton("KALSHI", "Kalshi")],
          [makeButton("OPINION", "Opinion")],
          [
            { text: txt.selectAll, callback_data: "source_all" },
            { text: txt.clearAll, callback_data: "source_none" },
          ],
          [{ text: txt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  if (data === "menu_language") {
    await answerCallbackQuery(queryId);

    await editMessage(
      message.chat.id,
      message.message_id,
      `${txt.languageTitle}\n\n${txt.languageDesc}`,
      {
        inline_keyboard: [
          [
            { text: subscriber.language === "EN" ? "English ✓" : "English", callback_data: "lang_EN" },
            { text: subscriber.language === "ZH" ? "中文 ✓" : "中文", callback_data: "lang_ZH" },
          ],
          [{ text: txt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  if (data.startsWith("lang_")) {
    const newLang = data.replace("lang_", "") as Language;
    await prisma.telegramSubscriber.update({
      where: { chatId },
      data: { language: newLang },
    });

    const newTxt = getText(newLang);
    await answerCallbackQuery(queryId, newTxt.languageSet);

    await editMessage(
      message.chat.id,
      message.message_id,
      `${newTxt.languageTitle}\n\n${newTxt.languageDesc}`,
      {
        inline_keyboard: [
          [
            { text: newLang === "EN" ? "English ✓" : "English", callback_data: "lang_EN" },
            { text: newLang === "ZH" ? "中文 ✓" : "中文", callback_data: "lang_ZH" },
          ],
          [{ text: newTxt.back, callback_data: "menu_settings" }],
        ],
      }
    );
    return;
  }

  await answerCallbackQuery(queryId);
}

async function handleBotAddedToChat(chat: TelegramChat) {
  const chatId = chat.id.toString();

  await prisma.telegramSubscriber.upsert({
    where: { chatId },
    create: {
      chatId,
      type: mapChatType(chat.type),
      title: chat.title,
      username: chat.username,
      isActive: true,
    },
    update: {
      isActive: true,
      title: chat.title,
      username: chat.username,
    },
  });
}

async function handleBotRemovedFromChat(chat: TelegramChat) {
  const chatId = chat.id.toString();

  await prisma.telegramSubscriber.updateMany({
    where: { chatId },
    data: { isActive: false },
  });
}

export async function POST(request: NextRequest) {
  const secretToken = request.headers.get("x-telegram-bot-api-secret-token");
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (expectedSecret && secretToken !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const update: TelegramUpdate = await request.json();

    if (update.callback_query) {
      await handleCallbackQuery(update.callback_query);
      return NextResponse.json({ ok: true });
    }

    if (update.message?.text) {
      const { chat, from, text } = update.message;
      const [command, ...argParts] = text.split(" ");
      const args = argParts.join(" ");
      const cmd = command.toLowerCase().replace(/@\w+$/, "");

      switch (cmd) {
        case "/start":
          await handleStart(chat, from, args || undefined);
          break;
        case "/stop":
          await handleStop(chat);
          break;
        case "/settings":
          await handleSettings(chat, from);
          break;
        case "/threshold":
          await handleThresholdCommand(chat, args, from);
          break;
        case "/source":
        case "/sources":
          await handleSourceCommand(chat, from);
          break;
        case "/language":
        case "/lang":
          await handleLanguageCommand(chat, from);
          break;
        case "/bind":
        case "/link":
          await handleBindCommand(chat, args, from);
          break;
        case "/help":
          await handleHelp(chat);
          break;
      }
    }

    if (update.my_chat_member) {
      const { chat, new_chat_member } = update.my_chat_member;
      const botToken = process.env.TELEGRAM_BOT_TOKEN;

      if (botToken) {
        const botIdMatch = botToken.match(/^(\d+):/);
        const botId = botIdMatch ? parseInt(botIdMatch[1]) : null;

        if (botId && new_chat_member.user.id === botId) {
          if (new_chat_member.status === "member" || new_chat_member.status === "administrator") {
            await handleBotAddedToChat(chat);
          } else if (new_chat_member.status === "left" || new_chat_member.status === "kicked") {
            await handleBotRemovedFromChat(chat);
          }
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error:", error);
    return NextResponse.json({ ok: true });
  }
}

export async function GET() {
  return NextResponse.json({ status: "Telegram webhook endpoint" });
}
