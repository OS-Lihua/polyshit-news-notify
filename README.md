# PolyShit

预测市场新闻聚合平台 - 聚合 Polymarket、Kalshi、Opinion 等平台的高概率事件并推送到 Twitter/Telegram。

## 技术栈

- **框架**: Next.js 16 (App Router)
- **数据库**: PostgreSQL + Prisma ORM
- **认证**: NextAuth.js (GitHub/Google OAuth)
- **UI**: Tailwind CSS + shadcn/ui
- **推送**: Twitter API + Telegram Bot

## 快速开始

### 1. 安装依赖

```bash
bun install
```

### 2. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入以下必需配置：

| 变量 | 说明 | 获取方式 |
|------|------|----------|
| `DATABASE_URL` | PostgreSQL 连接字符串 | 本地或云数据库 |
| `NEXTAUTH_SECRET` | 认证密钥 | `openssl rand -base64 32` |
| `AUTH_GITHUB_ID` | GitHub OAuth ID | [GitHub Developer Settings](https://github.com/settings/developers) |
| `AUTH_GITHUB_SECRET` | GitHub OAuth Secret | 同上 |

可选配置：
- `TELEGRAM_BOT_TOKEN` - Telegram 推送（通过 @BotFather 创建）
- `TELEGRAM_WEBHOOK_SECRET` - Webhook 安全验证密钥（`openssl rand -hex 32`）
- `TWITTER_*` - Twitter 推送（[Twitter Developer Portal](https://developer.twitter.com)）
- `FETCH_INTERVAL_MS` - 同步间隔，默认 60000ms（1分钟）
- `DEFAULT_THRESHOLD` - 推送阈值，默认 0.90（90%）

### 3. 初始化数据库

```bash
bunx prisma generate
bunx prisma db push
```

### 4. 启动开发服务器

```bash
bun dev
```

访问 http://localhost:3000

## 同步机制

项目启动后会自动开始同步 Polymarket 数据：

1. **首次启动**: 拉取所有高概率市场（≥90% 或 ≤10%），存入数据库但不推送消息
2. **定时轮询**: 每分钟检查一次市场变化
3. **阈值跨越检测**: 只有**刚跨过阈值**的市场才会推送消息

| 场景 | 网页显示 | 推送消息 |
|------|----------|----------|
| 首次入库，已 ≥90% | ✅ | ❌ |
| 85% → 92% (跨越90%) | ✅ | ✅ |
| 91% → 95% (未跨越) | ✅ | ❌ |
| 15% → 8% (跨越10%) | ✅ | ✅ |

## Telegram Bot 配置（本地开发）

本地开发时需要使用 ngrok 暴露服务，让 Telegram 能回调到你的本地服务器。

### 1. 启动 ngrok

```bash
# 安装 ngrok（如果没有）
brew install ngrok

# 启动 ngrok 暴露 3000 端口
ngrok http 3000
```

ngrok 会显示一个公网 URL，如：`https://xxxx.ngrok-free.app`

### 2. 设置 Telegram Webhook

```bash
# 生成 webhook secret（可选但推荐）
export TELEGRAM_WEBHOOK_SECRET=$(openssl rand -hex 32)
echo "TELEGRAM_WEBHOOK_SECRET=\"${TELEGRAM_WEBHOOK_SECRET}\"" 
# 将上面输出的内容添加到 .env.local

# 设置 webhook（替换为你的 ngrok URL 和 bot token）
curl "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook?url=https://你的ngrok地址/api/telegram/webhook&secret_token=${TELEGRAM_WEBHOOK_SECRET}"
```

### 3. 验证 Webhook

```bash
curl -s "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getWebhookInfo" | jq .
```

应该看到 `"url": "https://你的ngrok地址/api/telegram/webhook"`

### 4. 订阅 Bot

在 Telegram 中搜索你的 bot，发送 `/start` 命令即可订阅推送。

> **注意**: ngrok 免费版每次启动 URL 会变，需要重新设置 webhook。

### 5. Telegram Bot 命令

| 命令 | 说明 |
|------|------|
| `/start` | 订阅推送 |
| `/stop` | 取消订阅 |
| `/settings` | 打开设置菜单（支持按钮交互） |
| `/threshold [50-99]` | 设置概率阈值 |
| `/source` | 选择市场来源 |

## Telegram Login Widget（生产环境）

有 HTTPS 域名后可启用 Telegram 一键登录/绑定功能。

### 1. 配置 BotFather

```
/setdomain
选择你的 bot
输入你的域名（如 example.com）
```

### 2. 添加环境变量

```bash
TELEGRAM_LOGIN_ENABLED="true"
TELEGRAM_BOT_USERNAME="your_bot_username"
```

### 3. 功能说明

启用后，用户可以在网站上：
- 使用 Telegram 一键绑定账号
- 设置会自动同步到 Telegram Bot

## 常用命令

```bash
bun dev              # 启动开发服务器
bun run build        # 构建生产版本
bun run start        # 启动生产服务器
bun run lint         # 代码检查

bunx prisma studio   # 可视化数据库管理
bunx prisma generate # 重新生成 Prisma Client
bunx prisma migrate dev # 创建并应用迁移
```

## 项目结构

```
src/
├── app/                  # Next.js App Router
│   ├── admin/           # 管理后台页面
│   ├── api/             # API 路由
│   └── actions/         # Server Actions
├── components/          # React 组件
│   └── ui/              # shadcn/ui 组件
├── instrumentation.ts   # 项目启动钩子（自动同步）
└── lib/
    ├── polymarket/      # Polymarket API 客户端
    │   ├── client.ts    # API 调用
    │   ├── sync.ts      # 同步逻辑
    │   └── scheduler.ts # 定时调度器
    └── publishers/      # 推送渠道（Twitter/Telegram）

prisma/
├── schema.prisma        # 数据库模型
└── migrations/          # 数据库迁移

docs/
├── plans/               # 产品文档
└── guides/              # 使用指南
```

## 文档

- [PRD 产品需求文档](docs/plans/prd.md)
- [技术方案](docs/plans/tech.md)
- [里程碑计划](docs/plans/milestones.md)
- [CLOB API Key 获取指南](docs/guides/clob-api-key.md)

## License

MIT
