# Polymarket CLOB API Key 获取步骤指南

- 日期: 2026-02-03
- 适用: 需要访问 CLOB 私有方法（L2）或签名请求的场景

**背景要点**
- CLOB 有两级认证: L1 使用钱包私钥签名，L2 使用 API Key/Secret/Passphrase。
- 公共行情/市场数据可不带认证访问，涉及账户操作才需要 L2。

**步骤**
1. 准备 Polymarket 账户并确保有可用的钱包地址。
2. 在 Polymarket 设置页面确认已生成 Profile 地址（若未生成需先登录并完成初始化）。
3. 准备该钱包的私钥（不要泄露，务必放在环境变量中）。
4. 使用官方 CLOB Client 通过 L1 生成或派生 API Key。
5. 将 `apiKey`、`secret`、`passphrase` 保存到 `.env`。

**TypeScript 示例（生成或派生 API Key）**
```ts
import { ClobClient } from "@polymarket/clob-client";
import { Wallet } from "ethers";

const HOST = "https://clob.polymarket.com";
const CHAIN_ID = 137; // Polygon 主网

const signer = new Wallet(process.env.PRIVATE_KEY as string);
const client = new ClobClient(HOST, CHAIN_ID, signer);

// 若已存在则派生，否则创建
const apiCreds = await client.createOrDeriveApiKey();

console.log(apiCreds);
```

**注意事项**
- 每个钱包同时仅能有一个有效 API Key。
- 若丢失 API Key 但仍保存 nonce，可用 `deriveApiKey()` 恢复。
- 若同时丢失 API Key 与 nonce，只能重新创建新的 API Key。
- 永远不要将私钥提交到仓库或日志中。

**参考**
- https://docs.polymarket.com/developers/CLOB/authentication
- https://docs.polymarket.com/developers/CLOB/clients/methods-l1
- https://docs.polymarket.com/developers/CLOB/clients
- https://docs.polymarket.com/developers/CLOB/quickstart

