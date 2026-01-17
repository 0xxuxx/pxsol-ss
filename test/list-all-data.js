const {
  Connection,
  PublicKey,
} = require("@solana/web3.js");
require("dotenv").config();

// 配置
const RPC_URL = process.env.SOLANA_RPC_URL || "http://127.0.0.1:8899";
const PROGRAM_ID = new PublicKey(
  process.env.PROGRAM_ID || "GLb7eUyExvAHJBPBhipCEYTgeY8fpExnait6N8wbbMs8"
);

async function listAllStoredData() {
  try {
    const connection = new Connection(RPC_URL, "confirmed");
    console.log(`\n✓ Connected to: ${RPC_URL}`);
    console.log(`✓ Program ID: ${PROGRAM_ID.toBase58()}\n`);

    // 获取所有由该程序所有的账户
    console.log("📝 Fetching all program accounts...\n");
    const accounts = await connection.getProgramAccounts(PROGRAM_ID);

    if (accounts.length === 0) {
      console.log("❌ No accounts found for this program\n");
      return;
    }

    console.log(`✅ Found ${accounts.length} account(s)\n`);
    console.log("═".repeat(100));

    // 遍历所有账户并显示数据
    accounts.forEach((account, index) => {
      const { pubkey, account: accountInfo } = account;
      const data = accountInfo.data;

      console.log(`\n📍 Account #${index + 1}`);
      console.log(`   Address: ${pubkey.toBase58()}`);
      console.log(`   Owner: ${accountInfo.owner.toBase58()}`);
      console.log(`   Lamports: ${accountInfo.lamports}`);
      console.log(`   Data Size: ${data.length} bytes`);
      console.log(`   Executable: ${accountInfo.executable}`);
      
      if (data.length > 0) {
        console.log(`   Data (string): ${data.toString()}`);
        console.log(`   Data (hex): ${data.toString("hex")}`);
      } else {
        console.log(`   Data: (empty)`);
      }
    });

    console.log("\n" + "═".repeat(100));
    console.log(`\n📊 Summary: Total ${accounts.length} account(s) with data\n`);

    // 统计数据大小
    const totalLamports = accounts.reduce((sum, account) => sum + account.account.lamports, 0);
    const totalDataSize = accounts.reduce((sum, account) => sum + account.account.data.length, 0);

    console.log(`💰 Total Lamports: ${totalLamports} (${(totalLamports / 1e9).toFixed(4)} SOL)`);
    console.log(`📦 Total Data Size: ${totalDataSize} bytes\n`);

  } catch (error) {
    console.error("✗ Error:", error.message);
    if (error.response) {
      console.error("Response:", error.response);
    }
    process.exit(1);
  }
}

listAllStoredData();
