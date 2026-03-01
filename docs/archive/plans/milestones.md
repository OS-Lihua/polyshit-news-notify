# Polymarket 高概率事件推送 - Milestones

- 日期: 2026-02-03
- 方式: 大阶段 + 子任务清单 + 并行标注

**并行开发总览**
- 基线阶段: M1（完成后才能并行）。
- 并行阶段: M2 + M3 + M4 + M5（依赖接口契约冻结）。
- 汇聚阶段: M6（依赖 M2/M3/M4/M5）。
- 收敛阶段: M7（依赖 M6）。

**M1 架构与工程基线**
- 状态: Done
- 目标: 建立 Clean Architecture 骨架与 TDD 流程
- Parallelizable with: 无
- TODO: 初始化目录结构 `core/use-cases/ports/adapters`
- TODO: 写入 `AGENT.md` 严格 TDD 规约
- TODO: 引入测试框架（Vitest）并配置脚本
- TODO: 搭建 GitHub Actions CI（lint/test），作为后续迭代基线
- TODO: 配置加载骨架（env + yaml）
- TODO: 日志基础设施（结构化日志接口）
- 验收: 代码结构与测试框架可运行

**M2 核心领域与用例**
- 状态: Todo
- 目标: Domain 与 Use Case 可独立测试
- Parallelizable with: M3, M4, M5
- TODO: 定义 Domain 实体与值对象（Market/Event/Outcome/Price/Signal）
- TODO: 定义 RuleType 与 Domain Event
- TODO: 定义 Ports 接口与契约测试
- TODO: 实现 `EvaluateSignalsUseCase`
- TODO: 实现 `PollMarketsUseCase` 与 `RunWorkerOnceUseCase`
- TODO: Domain/Use Cases 单元测试覆盖
- 验收: 无外部依赖测试通过

**M3 数据接入层（Gamma/CLOB）**
- 状态: Todo
- 目标: 可生成 CandidateMarket 列表
- Parallelizable with: M2, M4, M5
- TODO: Gamma adapter（markets/events/tags）
- TODO: CLOB adapter（价格快照 listPrices）
- TODO: Anti-Corruption Layer 映射到 Domain
- TODO: 速率限制与重试策略
- TODO: Fixture 与 Mock 数据集
- TODO: Adapter 契约测试
- 验收: 通过契约测试输出标准 Market/PriceSnapshot

**M4 持久化与 Prisma**
- 状态: Todo
- 目标: 可持久化市场、快照、通知与运行日志
- Parallelizable with: M2, M3, M5
- TODO: Prisma schema 定义（Market/Event/Outcome/PriceSnapshot/Notification/RunLog）
- TODO: 迁移与本地数据库初始化
- TODO: Repository Adapter 实现
- TODO: 去重约束 `market_id + rule_type`
- TODO: Repository 契约测试
- 验收: CRUD 与去重逻辑通过测试

**M5 通知与文案**
- 状态: Todo
- 目标: TG 消息可发送并记录
- Parallelizable with: M2, M3, M4
- TODO: Telegram Notifier 适配器
- TODO: MarkdownV2 转义与模板
- TODO: `NotificationPayload` 与消息格式测试
- TODO: 摘要提示词加载（config/prompts）
- TODO: Notification 记录与 message_id 保存
- 验收: Mock 环境下可发送并记录

**M6 Worker 组装与调度**
- 状态: Todo
- 目标: 周期运行与完整流程
- Parallelizable with: 无
- TODO: 组合依赖注入（Composition Root）
- TODO: Worker 调度（5 分钟）
- TODO: 运行结果统计与 RunLog 写入
- TODO: 失败重试与退避
- 验收: 端到端流程成功运行

**M7 可观测性与质量**
- 状态: Todo
- 目标: 运行稳定与可追踪
- Parallelizable with: 无
- TODO: 结构化日志字段规范
- TODO: 关键指标输出（命中数/失败数/耗时）
- TODO: 健康检查与告警预留
- TODO: 端到端测试覆盖
- TODO: CI/CD 流程逐步完善（测试矩阵、缓存、覆盖率门槛）
- 验收: 稳定运行且错误可定位

**M8 可选增强**
- 状态: Later
- Parallelizable with: 可独立进行
- TODO: Web 管理面板
- TODO: X/Web 推送
- TODO: 动量/快速变化规则
- TODO: 双语与摘要增强

