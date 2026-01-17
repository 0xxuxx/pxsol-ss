# Solana 链上合约调用环境已初始化

## 已安装的包

- **@solana/web3.js** - Solana 网络交互库
- **@solana/spl-token** - SPL Token 操作库  
- **@coral-xyz/anchor** - Anchor 框架（可选，用于复杂合约）
- **dotenv** - 环境变量管理

## pnpm-lock.yaml
pnpm 依赖锁定文件已生成，确保依赖版本一致性。

## 可用的 npm 脚本

```bash
# 编译 Solana 程序（sBPF）
pnpm run build

# 运行测试
pnpm run test

# 监听文件变化并自动编译
pnpm run dev

# 部署程序到链上
pnpm run deploy
```

## 环境配置

创建 `.env` 文件用于配置：

```env
SOLANA_RPC_URL=https://api.devnet.solana.com
PROGRAM_ID=<your_program_id>
KEYPAIR_PATH=/path/to/keypair.json
```

## 示例合约调用

查看 `call-contract.ts` 了解如何：
- 连接到 Solana 网络
- 创建交易
- 调用链上程序

## 下一步

1. 编译您的 Solana 程序：`pnpm run build`
2. 部署到测试网：`pnpm run deploy`
3. 根据您的合约需求修改 `call-contract.ts` 中的调用逻辑

solana-test-validator


solana config set --url http://127.0.0.1:8899

solana-keygen new -o ./target/deploy/pxsol_ss-keypair.json

## 初次部署
solana program deploy ./target/deploy/pxsol_ss.so --program-id ./target/deploy/pxsol_ss-keypair.json
