// Solana devnet wallet, token mint, and transfer example
// Make sure to run: npm install @solana/web3.js @solana/spl-token bs58

const { Connection, clusterApiUrl, Keypair, LAMPORTS_PER_SOL } = require("@solana/web3.js");
const { createMint, getOrCreateAssociatedTokenAccount, mintTo, transfer } = require("@solana/spl-token");
const bs58 = require("bs58");

// Paste your base58 secret key string below
const BASE58_SECRET_KEY = "3yXC56xNfXQAtn5DavX6WqxRzg33Vd5hYvuHuSmamCV9o4v8kypsHFqi3SoHxSxurguPHHNNjfT329ADANh4rB2H";
const secretKey = bs58.decode(BASE58_SECRET_KEY);
const wallet = Keypair.fromSecretKey(secretKey);

async function main() {
  // Connect to Solana devnet
  const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
  console.log("Wallet public key:", wallet.publicKey.toBase58());

  // Airdrop SOL for fees (devnet only)
  try {
    const airdropSignature = await connection.requestAirdrop(wallet.publicKey, 2 * LAMPORTS_PER_SOL);
    await connection.confirmTransaction(airdropSignature, "confirmed");
    console.log("Airdropped 2 SOL to wallet");
  } catch (err) {
    console.error("Airdrop failed:", err.message);
    return;
  }

  // Create a new token (mint)
  const mint = await createMint(connection, wallet, wallet.publicKey, null, 9);
  console.log("New token mint address:", mint.toBase58());

  // Create a token account for wallet
  const tokenAccount = await getOrCreateAssociatedTokenAccount(connection, wallet, mint, wallet.publicKey);
  console.log("Token account:", tokenAccount.address.toBase58());

  // Mint supply (e.g., 1,000,000 tokens with 9 decimals)
  const amount = 1_000_000 * 10 ** 9;
  await mintTo(connection, wallet, mint, tokenAccount.address, wallet.publicKey, amount);
  console.log("Minted", amount / 10 ** 9, "tokens to wallet");

  // Transfer tokens to another wallet
  const recipient = Keypair.generate();
  const recipientTokenAccount = await getOrCreateAssociatedTokenAccount(connection, wallet, mint, recipient.publicKey);
  await transfer(connection, wallet, tokenAccount.address, recipientTokenAccount.address, wallet.publicKey, 100 * 10 ** 9);
  console.log("Transferred 100 tokens to recipient:", recipient.publicKey.toBase58());
}

main().catch((err) => {
  console.error("Unexpected error:", err);
});
