# Vercel 部署指南（首选）

以下步骤以 `origin/main` 为基准，遵循“最小改动即可上线”。

## 1. 准备数据库
- 推荐：Neon / Supabase / RDS
- 获取 `DATABASE_URL`

## 2. 在 Vercel 创建项目
- 连接仓库并选择 `main` 分支
- Framework 选择 Next.js

## 3. 设置环境变量
在 Vercel 项目 Settings → Environment Variables 中添加：
- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`（生产域名）
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`
- `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`
- `TWITTER_API_KEY` / `TWITTER_API_SECRET` / `TWITTER_ACCESS_TOKEN` / `TWITTER_ACCESS_SECRET`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`（可选）
- `DEFAULT_THRESHOLD`（如 `0.90`）
- `CRON_SECRET`

> 若只启用 Google 或 GitHub，请确保另一组不为空或改为移除（当前代码固定加载两种 provider，建议两套都配齐）。

## 4. Prisma 迁移
建议在 Vercel 的 Build Command 中加入：
```
pnpm prisma migrate deploy && pnpm build
```

如果不修改 Build Command，则需在部署后手动执行一次：
```
pnpm prisma migrate deploy
```

## 5. Telegram Webhook（主分支）
用于 /start /stop 订阅流程，建议设置 Webhook：
```
POST https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook
{
  "url": "https://<YOUR_DOMAIN>/api/telegram/webhook",
  "secret_token": "<TELEGRAM_WEBHOOK_SECRET>"
}
```

## 6. 配置 Vercel Cron
在 Vercel → Cron Jobs：
- URL：`https://<YOUR_DOMAIN>/api/cron/sync`
- Header：`Authorization: Bearer <CRON_SECRET>`
- 频率：1-5 分钟

## 7. 验证上线
- 访问首页，确认可看到高概率市场列表
- 访问 `/admin` 登录后台
- 在后台检查发布历史与连接状态
- 手动触发 `/api/cron/sync` 验证同步
