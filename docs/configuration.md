# 配置与环境变量

## 环境变量（生产最小集合）
- `DATABASE_URL`：Postgres 连接字符串
- `NEXTAUTH_SECRET`：NextAuth 密钥
- `NEXTAUTH_URL`：站点 URL（生产必须）
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`：Google OAuth
- `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`：GitHub OAuth
- `TWITTER_API_KEY` / `TWITTER_API_SECRET` / `TWITTER_ACCESS_TOKEN` / `TWITTER_ACCESS_SECRET`
- `TELEGRAM_BOT_TOKEN`
- `DEFAULT_THRESHOLD`：默认阈值（如 `0.90`）
- `CRON_SECRET`：保护 `/api/cron/sync`

> 若只启用一种 OAuth 提供方，请确保另一个 provider 不要为空或改为移除（当前代码固定加载 GitHub/Google，因此请至少配置一个）。

## Telegram 配置差异
- `origin/main`：使用订阅者广播
  - 需要：`TELEGRAM_BOT_TOKEN`
  - 推荐：`TELEGRAM_WEBHOOK_SECRET`（用于验证 Webhook）
  - 不再需要 `TELEGRAM_CHAT_ID`

- `Wenbo-dev1`：使用单一 Chat 推送
  - 需要：`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`

## 过滤与提示词（开发分支能力）
- `config/filters.yaml`：分类与黑名单
- `config/prompts/summary.txt`：摘要模板

当前运行时尚未使用这些配置，但可作为后续接入基础。
