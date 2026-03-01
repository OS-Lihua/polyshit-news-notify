# Polymarket 高概率事件推送 - 设计文档

- 日期: 2026-02-03
- 状态: 已确认
- 范围: MVP（TG 推送）

**范围与用户流程**
- 目标: 自动发现 Polymarket 高概率事件并推送到 TG。
- 判定规则: 任一 outcome 价格 > 0.9 即触发。
- 排除条件: 已关闭、已结算、暂停交易市场。
- 分类: 对齐官网分类，支持 YAML 黑名单过滤。
- 推送粒度: 每个 market 一条。
- 去重策略: 同一 market 仅推送一次。
- 触发策略: MVP 仅“首次超过 0.9 即推送”，后续预留动量/快速变化策略。

**架构与组件（方案 B）**
- 结构: Next.js Web + Worker 进程，同仓共享 `src/lib` 逻辑与 Prisma。
- Worker: 周期拉取 Gamma + CLOB，筛选命中并推送 TG。
- Web: 后续承载配置与可观测性页面。
- 渠道: `Notifier` 接口先实现 TG，预留 X/Web。

**数据模型与存储**
- `Market`: market 基本信息。
- `Event`: 事件元信息，与 `Market` 关联。
- `Outcome`: outcome 列表，与 `Market` 关联。
- `PriceSnapshot`: 价格快照，记录来源与时间。
- `Notification`: 推送记录，用于去重与追踪。
- `RunLog`: 抓取与推送运行日志。

**数据流与规则引擎**
- 拉取: `fetchGamma()` 获取市场/事件/分类元信息；`fetchClob()` 获取价格。
- 合并: 以 `market_id` 为主键拼接为 `CandidateMarket`。
- 过滤顺序: 状态过滤 → 分类过滤 → 黑名单过滤 → 阈值判断 → 去重检查。
- 命中后: 记录 `PriceSnapshot`，生成 `NotificationPayload`，推送 TG 并写入 `Notification`。

**通知与文案**
- TG: `grammy` 发送 MarkdownV2，记录 `message_id`。
- 文案: 默认模板；可选 LLM 摘要（仅基于元信息，不臆造）。
- 提示词: 默认模板可在代码中提供，配置化模板放 `config/prompts/`。

**配置与可观测性**
- `.env`: 密钥与端点。
- `config/filters.yaml`: 分类与黑名单。
- `config/prompts/summary.txt`: 摘要提示词。
- 运行日志: `RunLog` + 结构化日志；API 失败重试与退避。

