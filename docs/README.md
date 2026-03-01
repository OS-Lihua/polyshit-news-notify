# PolyShit 文档

最后更新：2026-02-03

本目录是当前项目的真实状态文档，强调“最小改动可部署”。

## 快速导航
- `overview.md`：产品与系统概览
- `prd.md`：产品需求与功能列表（含完成度）
- `tech.md`：技术实现与架构说明
- `configuration.md`：环境变量与过滤配置
- `deployment/vercel.md`：Vercel 部署指南（首选）
- `operations.md`：运行、运维与排错

## 分支进展说明
- `origin/main` 比 `Wenbo-dev1` 更新，包含 Telegram 订阅/Webhook、`.env.example` 与 `.env.local`。
- `Wenbo-dev1` 额外包含 Clean Architecture 核心用例与 YAML 配置适配器，但尚未接入运行时。

文档默认以 `main` 作为生产部署参考；如果你仍停留在 `Wenbo-dev1`，请注意 Telegram 配置方式与运行时行为略有差异（见 `configuration.md` 与 `operations.md`）。
