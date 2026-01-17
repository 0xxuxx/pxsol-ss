const {
  Connection,
  PublicKey,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
  Keypair,
  SystemProgram,
} = require("@solana/web3.js");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// 配置
const RPC_URL = process.env.SOLANA_RPC_URL || "http://127.0.0.1:8899";
const PROGRAM_ID = new PublicKey(
  process.env.PROGRAM_ID || "GLb7eUyExvAHJBPBhipCEYTgeY8fpExnait6N8wbbMs8"
);
const WALLET_KEYPAIR_PATH =
  process.env.KEYPAIR_PATH || "/Users/xuyanjun/.config/solana/id.json";

// 要存储的数据
const DATA_TO_STORE = Buffer.from("Hello, Solana!, 我是第二个版本");

async function callOnChainProgram() {
  try {
    // 连接到 Solana 网络
    const connection = new Connection(RPC_URL, "confirmed");
    console.log(`\n✓ Connected to: ${RPC_URL}`);
    console.log(`✓ Program ID: ${PROGRAM_ID.toBase58()}\n`);

    // 加载钱包密钥对（部署程序的账户）
    const secretKeyString = fs.readFileSync(WALLET_KEYPAIR_PATH, "utf-8");
    const secretKeyArray = JSON.parse(secretKeyString);
    const walletKeypair = Keypair.fromSecretKey(new Uint8Array(secretKeyArray));

    console.log(`✓ Wallet Public Key: ${walletKeypair.publicKey.toBase58()}`);
    const walletBalance = await connection.getBalance(walletKeypair.publicKey);
    console.log(`✓ Wallet Balance: ${(walletBalance / 1e9).toFixed(4)} SOL`);

    // 生成新的 payer 账户用于调用程序
    const payerKeypair = Keypair.generate();
    console.log(`\n✓ Generated Payer Public Key: ${payerKeypair.publicKey.toBase58()}`);

    // 从 wallet 转账 1 SOL 到 payer 账户
    console.log("\n📝 Transferring 1 SOL from wallet to payer...");
    const transferIx = SystemProgram.transfer({
      fromPubkey: walletKeypair.publicKey,
      toPubkey: payerKeypair.publicKey,
      lamports: 1e9, // 1 SOL
    });

    const transferTx = new Transaction().add(transferIx);
    const { blockhash: blockhash1 } = await connection.getLatestBlockhash();
    transferTx.recentBlockhash = blockhash1;
    transferTx.feePayer = walletKeypair.publicKey;

    const transferSignature = await sendAndConfirmTransaction(connection, transferTx, [
      walletKeypair,
    ]);
    console.log(`✅ Transfer confirmed: ${transferSignature}`);

    // 验证 payer 账户余额
    const payerBalance = await connection.getBalance(payerKeypair.publicKey);
    console.log(`✓ Payer Balance: ${(payerBalance / 1e9).toFixed(4)} SOL\n`);

    // 生成数据账户（使用程序衍生地址）
    const [dataAccountPubkey, bump] = PublicKey.findProgramAddressSync(
      [payerKeypair.publicKey.toBuffer()],
      PROGRAM_ID
    );

    console.log(`✓ Data Account (PDA): ${dataAccountPubkey.toBase58()}`);
    console.log(`✓ Bump Seed: ${bump}`);

    // 检查账户是否已初始化
    const dataAccountInfo = await connection.getAccountInfo(dataAccountPubkey);
    const isInitialized = dataAccountInfo !== null;
    console.log(`✓ Account Initialized: ${isInitialized}\n`);

    // 创建交易
    const transaction = new Transaction();

    // 添加程序调用指令
    const instruction = new TransactionInstruction({
      keys: [
        {
          pubkey: payerKeypair.publicKey,
          isSigner: true,
          isWritable: true,
        },
        {
          pubkey: dataAccountPubkey,
          isSigner: false,
          isWritable: true,
        },
        {
          pubkey: SystemProgram.programId,
          isSigner: false,
          isWritable: false,
        },
      ],
      programId: PROGRAM_ID,
      data: DATA_TO_STORE,
    });

    transaction.add(instruction);

    // 获取最新的 blockhash
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = payerKeypair.publicKey;

    console.log("📝 Calling on-chain program with payer...\n");

    // 签名并发送交易
    const signature = await sendAndConfirmTransaction(connection, transaction, [
      payerKeypair,
    ]);

    console.log(`✅ Transaction confirmed!`);
    console.log(`✅ Signature: ${signature}\n`);

    // 验证数据账户
    const updatedAccountInfo = await connection.getAccountInfo(dataAccountPubkey);
    if (updatedAccountInfo) {
      const storedData = updatedAccountInfo.data;
      console.log(`✓ Data Account Owner: ${updatedAccountInfo.owner.toBase58()}`);
      console.log(`✓ Data Account Lamports: ${updatedAccountInfo.lamports}`);
      console.log(`✓ Data Account Size: ${storedData.length} bytes`);
      console.log(`✓ Stored Data: ${storedData.toString()}\n`);
    }

    console.log("🎉 Program call completed successfully!");
  } catch (error) {
    console.error("✗ Error:", error.message);
    console.error(error);
    process.exit(1);
  }
}

// 运行
callOnChainProgram();
