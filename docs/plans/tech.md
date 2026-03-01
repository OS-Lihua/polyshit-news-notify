# Polymarket 高概率事件推送 - 技术方案

- 日期: 2026-02-03
- 版本: v1.2
- 架构: Clean Architecture + Hexagonal + 轻量 DDD

**架构目标**
- 业务逻辑独立于框架与外部服务。
- 核心逻辑可在无网络、无数据库环境下测试。
- 适配器可替换（Gamma/CLOB/TG/DB/配置来源）。
- 以端口约束依赖方向，保持扩展与可维护性。

**依赖规则**
- 依赖只能向内。
- Domain 不得依赖框架、数据库、外部 API、UI。
- Use Cases 只能依赖 Domain 与 Ports。
- Adapters 实现 Ports，与外部系统对接。
- Composition Root 仅在 `src/worker` 与 `src/app`。

**目录结构（建议）**
```
src/
  core/
    domain/
      entities/
      value-objects/
      services/
      events/
    use-cases/
    ports/
  adapters/
    market-data/
    price-data/
    persistence/
    notifiers/
    config/
    llm/
  infrastructure/
  worker/
  app/
config/
prisma/
```

**领域边界（Bounded Contexts）**
- Signal Discovery: 数据聚合、阈值评估、信号生成。
- Notification Delivery: 文案生成、通知发送、去重记录。
- Configuration: 分类/黑名单/提示词加载与验证。

**核心领域模型（Domain）**
- Market（聚合根）: `id/slug/title/categoryId/status/closeTime/eventId/url`。
- Event: `id/slug/title/categoryId`。
- Outcome: `id/name`。
- Price（值对象）: `value`（0..1），校验合法性。
- Signal（实体）: `marketId/outcomeId/ruleType/price/triggeredAt`。
- RuleType（值对象）: `first_over_0_9`。
- Domain Event: `SignalTriggered`。

**用例（Use Cases）**
- `PollMarketsUseCase`: 拉取候选市场并触发评估。
- `EvaluateSignalsUseCase`: 阈值判断与去重。
- `PersistSnapshotsUseCase`: 写入价格快照。
- `SendNotificationUseCase`: 生成文案并发送通知。
- `RunWorkerOnceUseCase`: 组合上述用例，作为调度入口。

**端口（Ports）**
- `MarketCatalogPort`: 获取市场与事件元信息（Gamma）。
- `PriceFeedPort`: 获取市场价格（CLOB）。
- `NotificationPort`: 发送通知（TG / X / Web）。
- `ConfigPort`: 加载分类/黑名单/提示词。
- `MarketRepositoryPort`: Upsert 市场与事件。
- `SnapshotRepositoryPort`: 写入价格快照。
- `NotificationRepositoryPort`: 去重与记录发送。
- `ClockPort`: 注入时间。
- `IdPort`: 生成 id。
- `SummaryGeneratorPort`: 生成摘要（可选）。

**接口契约（协作开发关键）**
以下契约视为“并行开发边界”，变更需同步更新 Tech Doc 与契约测试。

```ts
type MarketStatus = "ACTIVE" | "CLOSED" | "RESOLVED" | "SUSPENDED";

type Outcome = {
  id: string;
  name: string;
};

type Market = {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  status: MarketStatus;
  closeTime: Date | null;
  eventId: string | null;
  url: string;
  outcomes: Outcome[];
};

type Event = {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
};

type PriceSnapshot = {
  marketId: string;
  outcomeId: string;
  price: number; // 0..1
  source: "clob_last" | "clob_mid" | "clob_mark";
  asOf: Date;
};

type CandidateMarket = {
  market: Market;
  event?: Event;
  prices: PriceSnapshot[];
};

type NotificationPayload = {
  marketId: string;
  outcomeId: string;
  title: string;
  categoryId: string;
  price: number;
  url: string;
  summary?: string;
  triggeredAt: Date;
};

interface MarketCatalogPort {
  listMarkets(): Promise<Market[]>;
  listEvents(eventIds: string[]): Promise<Event[]>;
}

interface PriceFeedPort {
  listPrices(marketIds: string[]): Promise<PriceSnapshot[]>;
}

interface NotificationPort {
  send(payload: NotificationPayload): Promise<{ messageId?: string }>;
}

interface ConfigPort {
  load(): Promise<{ categories: string[]; blacklist: unknown; prompts: unknown }>;
}

interface NotificationRepositoryPort {
  hasSent(ruleType: string, marketId: string): Promise<boolean>;
  recordSent(payload: NotificationPayload, messageId?: string): Promise<void>;
}
```

**协作开发约束**
- `core` 层为稳定契约源，Adapters 不得绕过 Use Cases 直接调用 DB/网络。
- Port 的输入输出一旦确认，任何变更必须同步更新契约测试与文档。
- DTO 与 Domain 对象映射在 Adapter 层完成，Domain 禁止出现外部字段。

**数据接入映射（Anti-Corruption Layer）**
- Gamma -> Domain: `market.id/slug/title/closeTime/categoryId/outcomes`。
- CLOB -> PriceSnapshot: outcome 价格映射 `clob_last/mid/mark`。
- 状态字段统一映射到 `MarketStatus`。

**错误处理与可观测性**
- API 失败: 指数退避 + 最大重试次数。
- 结构化日志: JSON 输出，脱敏敏感字段。
- `RunLog` 记录每轮运行的状态与错误摘要。

**配置与提示词**
- `.env` 仅存密钥与端点。
- `config/filters.yaml` 管理分类与黑名单。
- `config/prompts/summary.txt` 管理摘要模板。

**测试与 TDD**
- Domain/Use Cases 只写单元测试，不允许网络/DB。
- Adapters 使用 Mock/Fixture 进行契约测试。
- 端到端测试仅覆盖 Worker 组合流程。

**参考**
- Gamma API: https://docs.polymarket.com/polymarket-gamma-api/overview
- Gamma 获取市场: https://docs.polymarket.com/polymarket-gamma-api/gamma-api-overview/markets
- Gamma 获取事件: https://docs.polymarket.com/polymarket-gamma-api/gamma-api-overview/events
- Gamma Rate Limits: https://docs.polymarket.com/quickstart/introduction/rate-limits
- CLOB Quickstart: https://docs.polymarket.com/developers/CLOB/quickstart
- CLOB Auth: https://docs.polymarket.com/developers/CLOB/authentication

