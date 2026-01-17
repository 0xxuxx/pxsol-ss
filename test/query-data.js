const {
  Connection,
  PublicKey,
  Keypair,
} = require("@solana/web3.js");
const fs = require("fs");
require("dotenv").config();

// 配置
const RPC_URL = process.env.SOLANA_RPC_URL || "http://127.0.0.1:8899";
const PROGRAM_ID = new PublicKey(
  process.env.PROGRAM_ID || "GLb7eUyExvAHJBPBhipCEYTgeY8fpExnait6N8wbbMs8"
);
const WALLET_KEYPAIR_PATH =
  process.env.KEYPAIR_PATH || "/Users/xuyanjun/.config/solana/id.json";

async function queryDataAccount() {
  try {
    const connection = new Connection(RPC_URL, "confirmed");
    console.log(`\n✓ Connected to: ${RPC_URL}\n`);

    // 加载钱包密钥对
    const secretKeyString = fs.readFileSync(WALLET_KEYPAIR_PATH, "utf-8");
    const secretKeyArray = JSON.parse(secretKeyString);
    const walletKeypair = Keypair.fromSecretKey(new Uint8Array(secretKeyArray));

    // 如果需要查询特定 payer 的数据，可以在这里传入
    // 这里假设您要查询之前创建的 payer 账户
    // 您可以手动传入一个 payer 公钥或从文件读取
    
    console.log("使用方式：");
    console.log("1. 从之前运行的输出中复制 Payer Public Key");
    console.log("2. 修改下面的 payerPublicKey 变量");
    console.log("3. 运行脚本查询数据\n");

    // 示例：手动指定要查询的 payer 公钥
    const payerPublicKey = new PublicKey("11111111111111111111111111111111"); // 替换为实际的 payer 公钥

    // 生成 PDA
    const [dataAccountPubkey, bump] = PublicKey.findProgramAddressSync(
      [payerPublicKey.toBuffer()],
      PROGRAM_ID
    );

    console.log(`✓ Data Account PDA: ${dataAccountPubkey.toBase58()}`);
    console.log(`✓ Bump Seed: ${bump}\n`);

    // 查询账户信息
    const accountInfo = await connection.getAccountInfo(dataAccountPubkey);

    if (accountInfo === null) {
      console.log("❌ Data Account not found or not initialized");
      return;
    }

    console.log("✅ Data Account Found!");
    console.log(`✓ Owner: ${accountInfo.owner.toBase58()}`);
    console.log(`✓ Lamports: ${accountInfo.lamports}`);
    console.log(`✓ Data Size: ${accountInfo.data.length} bytes`);
    console.log(`✓ Stored Data (hex): ${accountInfo.data.toString("hex")}`);
    console.log(`✓ Stored Data (string): ${accountInfo.data.toString()}\n`);

  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
}

queryDataAccount();
