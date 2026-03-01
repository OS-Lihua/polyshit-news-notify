# AGENT.md

## Purpose
本规约用于强制执行 Clean Architecture + TDD + 最佳实践，确保项目可测试、可维护、可扩展。

## Architectural Principles
- **Dependency Rule**: 依赖只能向内。
- Domain 不得依赖框架、数据库、外部 API、UI。
- Use Cases 只能依赖 Domain 与 Ports。
- Adapters 负责实现 Ports 并与外部系统交互。
- Composition Root 只在 `src/worker` 与 `src/app` 入口。

## Target Structure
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

## TDD Workflow (Strict)
1. **Red**: 先写失败测试（必须能失败）。
2. **Green**: 只写最小实现让测试通过。
3. **Refactor**: 清理结构，保证可读性与复用性。
4. **No Test, No Merge**: 任何功能必须有测试覆盖。

## Testing Strategy
- **Unit Tests**: 只测 Domain/Use Cases，不允许网络/DB。
- **Adapter Tests**: 使用 Mock/Fixture，验证与端口契约一致。
- **Integration Tests**: 仅在必要时接入真实 DB/外部 API。
- 测试必须可重复、无随机性、无时间漂移（使用 `ClockPort`）。
- 推荐测试位置:
  - `src/core/**/__tests__/*.test.ts`
  - `src/adapters/**/__tests__/*.test.ts`
  - `tests/integration/*.test.ts`

## Ports & Adapters
- 外部依赖一律通过 Port 注入。
- Adapters 不得包含业务规则。
- Ports 命名明确、职责单一。
- Use Case 不得直接调用 Prisma/HTTP SDK。

## Data & Config
- `.env` 只存密钥与端点，不写入仓库。
- 业务规则通过 `config/filters.yaml` 管理。
- 提示词通过 `config/prompts/summary.txt` 管理。
- 外部数据进入 Domain 前必须校验（`zod` 或等价方案）。

## Logging & Observability
- 使用结构化日志（JSON）。
- 日志不得泄露密钥或私钥。
- 每轮运行必须记录 `RunLog`。

## Code Quality
- 禁止 `any`，必须显式类型。
- 小函数、可组合、可测试。
- 命名统一使用领域语言（Market/Event/Outcome/Signal）。

## Definition of Done
- 需求实现 + 测试通过。
- 文档同步（PRD/Tech/Milestones）。
- 无未处理的 lint/error。

