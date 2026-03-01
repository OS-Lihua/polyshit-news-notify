# 项目概览

PolyShit 是一个“高概率事件广播系统”，自动从预测市场（当前实现为 Polymarket Gamma API）抓取市场数据，筛出高确定性事件，并发布到网站与社交渠道（Telegram / X）。

## 核心目标
- 让用户快速感知市场共识（例如 90%+ 的 YES 或 90%+ 的 NO）。
- 降低人工筛选成本，保持近实时更新。
- 可扩展到多平台（Kalshi、Opinion 等）。

## 用户与场景
- 交易者/信息订阅者：快速知晓市场共识。
- 运营者：通过后台监控发布状态和发布历史。

## 当前实现的系统形态
- Web 前台：展示高确定性市场列表。
- Admin 后台：统计、发布历史、设置与（主分支）Telegram 订阅者管理。
- 定时任务：通过 `/api/cron/sync` 执行抓取与发布。

## 数据流（高层）
1. Polymarket Gamma API → 获取市场列表
2. 过滤规则 → 90%+ YES 或 90%+ NO
3. 数据库 → Market + Publication 记录
4. 发布 → Telegram / X
5. 前台 → 展示高概率市场

## 系统边界与当前事实
- 已实现：Polymarket Gamma 拉取、阈值过滤、发布到 Telegram/X、后台统计与历史记录。
- 未实现：Kalshi/Opinion 数据接入、LLM 摘要生成、CLOB 价格源。
- 主分支新增：Telegram 订阅系统（Webhook + 广播）。
- 开发分支新增：核心 Domain/UseCase 与 YAML 配置适配器（未接入运行时）。

## 关键目录
- `src/lib/polymarket/*`：Polymarket 拉取与过滤
- `src/lib/publishers/*`：Telegram / X 发布
- `src/app/api/cron/sync`：同步与发布的入口
- `src/app/admin/*`：后台页面
- `prisma/schema.prisma`：数据库结构
