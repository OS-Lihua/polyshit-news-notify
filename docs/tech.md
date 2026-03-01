# 技术文档（2026-02-03）

## 技术栈
- Next.js 16 + React 19
- Prisma + PostgreSQL
- Telegram Bot API（grammy）
- Twitter/X API（twitter-api-v2）

## 架构概览
当前实现以 Next.js App Router 作为 Web 与 API 层，核心流程集中在：
- `src/lib/polymarket/*`：抓取、解析、过滤
- `src/lib/publishers/*`：发布到外部渠道
- `src/app/api/cron/sync`：定时同步入口

主分支另包含 Telegram 订阅系统和 Webhook；开发分支包含更“内聚”的 Core/UseCase/Port 结构，但尚未接入运行时。

## 数据流
1. `/api/cron/sync` 调用 `syncMarkets()`
2. `syncMarkets()` 拉取市场 → 过滤高概率 → upsert 入库
3. 对新确认市场进行发布（Telegram/X）
4. Publication 记录发布结果
5. Web 前台展示高概率市场

## 关键模块
- Polymarket 拉取与过滤：`src/lib/polymarket/client.ts`, `sync.ts`, `realtime-sync.ts`
- 发布器：`src/lib/publishers/telegram.ts`, `twitter.ts`
- Cron 入口：`src/app/api/cron/sync/route.ts`
- Admin：`src/app/admin/*`

## 数据模型（摘要）
- `Market`：市场核心字段、概率、状态、发布标记
- `Publication`：发布记录（渠道/状态/外部ID/错误）
- `Settings`：阈值与发布开关
- `TelegramSubscriber`（主分支）：订阅者列表

## 已实现特性说明
- 高概率规则：`probability >= threshold` 视为 YES 确认；`<= 1-threshold` 视为 NO 确认
- 发布去重：同一市场、同一方向只发布一次
- 前台页面为实时拉取（每次访问请求 Polymarket）

## 未接入但已有基础
- Clean Architecture Core（`src/core/*`）
- YAML 过滤规则适配器（`src/adapters/config/*`）
- LLM 摘要提示词（`config/prompts/summary.txt`）

这些模块尚未接入 `syncMarkets()` 的运行时流程，属于“已实现但未启用”。

## 安全与鉴权
- Admin 页面通过 NextAuth（Google/GitHub）授权
- 用户角色默认 ADMIN（见 `prisma/schema.prisma`）
- Cron 入口支持 `CRON_SECRET` 进行简单鉴权

## 技术债与潜在改进
- 主页实时拉取会增加 Polymarket API 负载，未来可改为后台同步 + 缓存
- 过滤与黑名单未接入运行时
- 发布失败重试目前仅记录，不自动重试
