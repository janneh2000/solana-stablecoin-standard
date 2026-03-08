import { Connection, Keypair } from "@solana/web3.js";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export const SSS_PROGRAM_ID = "dvEcUT1zy7r1deDesnvmPvsJ8zmyASyYYaWpZF6xgmp";
export const DEFAULT_RPC = "https://api.devnet.solana.com";

export function getConnection(): Connection {
  const rpc = process.env.RPC_URL ?? DEFAULT_RPC;
  return new Connection(rpc, "confirmed");
}

export function getWallet(): Keypair {
  const keyPath =
    process.env.KEYPAIR_PATH ??
    path.join(os.homedir(), ".config/solana/id.json");

  if (!fs.existsSync(keyPath)) {
    console.error(`❌ Keypair not found at ${keyPath}`);
    console.error(`   Set KEYPAIR_PATH env var or create ~/.config/solana/id.json`);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(keyPath, "utf-8"));
  return Keypair.fromSecretKey(Uint8Array.from(raw));
}
