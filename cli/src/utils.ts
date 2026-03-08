import { PublicKey } from "@solana/web3.js";
import { getConnection, SSS_PROGRAM_ID } from "./config";
import * as anchor from "@coral-xyz/anchor";

export function validateAddress(address: string): PublicKey {
  try {
    return new PublicKey(address);
  } catch {
    console.error(`❌ Invalid Solana address: ${address}`);
    process.exit(1);
  }
}

export function getConfigPda(authority: PublicKey): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from("stablecoin"), authority.toBuffer()],
    new PublicKey(SSS_PROGRAM_ID)
  );
  return pda;
}

export async function getProgram(wallet: anchor.Wallet): Promise<anchor.Program> {
  const connection = getConnection();
  const provider = new anchor.AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });
  const programId = new PublicKey(SSS_PROGRAM_ID);
  const idl = await anchor.Program.fetchIdl(programId, provider);
  if (!idl) {
    console.error("❌ Could not fetch IDL. Is the program deployed?");
    process.exit(1);
  }
  return new anchor.Program(idl, provider);
}

export function printSuccess(label: string, value: string) {
  console.log(`✅ ${label}: ${value}`);
}

export function printTable(rows: Record<string, string>) {
  const maxKey = Math.max(...Object.keys(rows).map((k) => k.length));
  for (const [k, v] of Object.entries(rows)) {
    console.log(`  ${k.padEnd(maxKey)} : ${v}`);
  }
}
