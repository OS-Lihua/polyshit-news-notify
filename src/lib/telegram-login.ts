import crypto from "crypto";

export interface TelegramLoginData {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

export function isTelegramLoginEnabled(): boolean {
  return !!(
    process.env.TELEGRAM_BOT_TOKEN &&
    process.env.TELEGRAM_LOGIN_ENABLED === "true"
  );
}

export function verifyTelegramLogin(data: TelegramLoginData): boolean {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) return false;

  const { hash, ...rest } = data;

  const dataCheckString = Object.keys(rest)
    .sort()
    .map((key) => `${key}=${rest[key as keyof typeof rest]}`)
    .join("\n");

  const secretKey = crypto.createHash("sha256").update(botToken).digest();

  const hmac = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  if (hmac !== hash) {
    return false;
  }

  const authDate = data.auth_date;
  const now = Math.floor(Date.now() / 1000);
  const maxAge = 86400;

  if (now - authDate > maxAge) {
    return false;
  }

  return true;
}

export function getTelegramWidgetConfig(): {
  botUsername: string;
  enabled: boolean;
} | null {
  if (!isTelegramLoginEnabled()) {
    return null;
  }

  const botUsername = process.env.TELEGRAM_BOT_USERNAME;
  if (!botUsername) {
    return null;
  }

  return {
    botUsername,
    enabled: true,
  };
}
