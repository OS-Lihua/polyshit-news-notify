# 运维与排错

## 常见问题
- 同步不执行：确认 Vercel Cron 是否配置，`CRON_SECRET` 是否一致。
- Telegram 无消息：确认 `TELEGRAM_BOT_TOKEN`；主分支需确认订阅者是否存在。
- X 发布失败：检查 API Key/Token 是否有效、是否被限流。
- Admin 无法登录：检查 OAuth 配置和 `NEXTAUTH_URL`。

## 关键日志
- `/api/cron/sync` 会输出同步与发布统计
- Telegram/X 发布失败会在日志中打印错误信息

## 推荐的运维动作
- 将 Cron 频率控制在 1-5 分钟，避免高频触发限流
- 定期检查 Publication 失败原因
- 若长期失败，暂停对应渠道（后台 Settings）

## 数据保留建议
- 可按业务周期定期归档 `Publication` 与过期 `Market`
- 当前未内置清理任务，可通过数据库脚本处理
