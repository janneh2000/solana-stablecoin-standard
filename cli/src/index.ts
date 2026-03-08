#!/usr/bin/env node
import { Command } from "commander";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import { getWallet, getConnection } from "./config";
import { validateAddress, getConfigPda, getProgram, printSuccess, printTable } from "./utils";

const program = new Command();

program
  .name("sss-token")
  .description("Solana Stablecoin Standard CLI")
  .version("0.1.0");

// ── INIT ────────────────────────────────────────────────────────────────────

program
  .command("init")
  .description("Initialize a new stablecoin")
  .option("--preset <preset>", "Preset to use: sss-1 or sss-2")
  .option("--name <name>", "Token name", "My Stablecoin")
  .option("--symbol <symbol>", "Token symbol", "MUSD")
  .option("--decimals <decimals>", "Decimals", "6")
  .action(async (opts) => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);

    const isSSS2 = opts.preset === "sss-2";

    console.log(`\n🚀 Initializing ${isSSS2 ? "SSS-2 (Compliant)" : "SSS-1 (Minimal)"} stablecoin...`);
    console.log(`   Name:    ${opts.name}`);
    console.log(`   Symbol:  ${opts.symbol}`);
    console.log(`   Preset:  ${opts.preset ?? "sss-1 (default)"}\n`);

    const tx = await prog.methods
      .initialize({
        name: opts.name,
        symbol: opts.symbol,
        uri: "",
        decimals: parseInt(opts.decimals),
        minterQuota: new anchor.BN(0),
        enableTransferHook: isSSS2,
        enablePermanentDelegate: isSSS2,
        defaultAccountFrozen: false,
      })
      .accounts({
        authority: wallet.publicKey,
        config: configPda,
        systemProgram: SystemProgram.programId,
      })
      .signers([wallet])
      .rpc();

    printSuccess("Config PDA", configPda.toBase58());
    printSuccess("Tx Signature", tx);
  });

// ── STATUS ───────────────────────────────────────────────────────────────────

program
  .command("status")
  .description("Show stablecoin status")
  .action(async () => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = await (prog.account as any).stablecoinConfig.fetch(configPda);

    console.log("\n📊 Stablecoin Status");
    console.log("─".repeat(50));
    printTable({
      Name: config.name,
      Symbol: config.symbol,
      Decimals: config.decimals.toString(),
      Paused: config.isPaused ? "⚠️  YES" : "✅ No",
      "SSS-2 (Compliance)": config.enableTransferHook ? "✅ Enabled" : "❌ Disabled",
      "Permanent Delegate": config.enablePermanentDelegate ? "✅ Enabled" : "❌ Disabled",
      "Minted Total": config.mintedTotal.toString(),
      "Minter Quota": config.minterQuota.toString() === "0" ? "Unlimited" : config.minterQuota.toString(),
      "Master Authority": config.masterAuthority.toBase58(),
      "Config PDA": configPda.toBase58(),
    });
  });

// ── MINT ─────────────────────────────────────────────────────────────────────

program
  .command("mint <recipient> <amount>")
  .description("Mint tokens to a recipient")
  .action(async (recipient, amount) => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);
    const recipientKey = validateAddress(recipient);

    console.log(`\n💰 Minting ${amount} tokens to ${recipientKey.toBase58()}...`);

    const tx = await prog.methods
      .mint(new anchor.BN(amount))
      .accounts({
        minter: wallet.publicKey,
        config: configPda,
      })
      .signers([wallet])
      .rpc();

    printSuccess("Tx Signature", tx);
  });

// ── FREEZE / THAW ────────────────────────────────────────────────────────────

program
  .command("freeze <address>")
  .description("Freeze a token account")
  .action(async (address) => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);
    validateAddress(address);

    console.log(`\n🧊 Freezing ${address}...`);
    const tx = await prog.methods
      .freezeAccount()
      .accounts({ authority: wallet.publicKey, config: configPda })
      .signers([wallet])
      .rpc();

    printSuccess("Tx Signature", tx);
  });

program
  .command("thaw <address>")
  .description("Thaw a frozen token account")
  .action(async (address) => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);
    validateAddress(address);

    console.log(`\n🔥 Thawing ${address}...`);
    const tx = await prog.methods
      .thawAccount()
      .accounts({ authority: wallet.publicKey, config: configPda })
      .signers([wallet])
      .rpc();

    printSuccess("Tx Signature", tx);
  });

// ── PAUSE / UNPAUSE ──────────────────────────────────────────────────────────

program
  .command("pause")
  .description("Pause all stablecoin operations (emergency stop)")
  .action(async () => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);

    console.log(`\n⏸️  Pausing stablecoin...`);
    const tx = await prog.methods
      .pause()
      .accounts({ authority: wallet.publicKey, config: configPda })
      .signers([wallet])
      .rpc();

    printSuccess("Tx Signature", tx);
  });

program
  .command("unpause")
  .description("Resume stablecoin operations")
  .action(async () => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);

    console.log(`\n▶️  Unpausing stablecoin...`);
    const tx = await prog.methods
      .unpause()
      .accounts({ authority: wallet.publicKey, config: configPda })
      .signers([wallet])
      .rpc();

    printSuccess("Tx Signature", tx);
  });

// ── BLACKLIST (SSS-2 only) ───────────────────────────────────────────────────

const blacklist = program
  .command("blacklist")
  .description("Manage blacklist (SSS-2 only)");

blacklist
  .command("add <address>")
  .description("Add address to blacklist")
  .requiredOption("--reason <reason>", "Reason for blacklisting")
  .action(async (address, opts) => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);
    const target = validateAddress(address);

    const [entryPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("blacklist"), configPda.toBuffer(), target.toBuffer()],
      prog.programId
    );

    console.log(`\n🚫 Blacklisting ${address}...`);
    console.log(`   Reason: ${opts.reason}`);

    const tx = await prog.methods
      .addToBlacklist(opts.reason)
      .accounts({
        blacklister: wallet.publicKey,
        config: configPda,
        target,
        entry: entryPda,
        systemProgram: SystemProgram.programId,
      })
      .signers([wallet])
      .rpc();

    printSuccess("Tx Signature", tx);
  });

blacklist
  .command("remove <address>")
  .description("Remove address from blacklist")
  .action(async (address) => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);
    const target = validateAddress(address);

    const [entryPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("blacklist"), configPda.toBuffer(), target.toBuffer()],
      prog.programId
    );

    console.log(`\n✅ Removing ${address} from blacklist...`);
    const tx = await prog.methods
      .removeFromBlacklist()
      .accounts({
        blacklister: wallet.publicKey,
        config: configPda,
        target,
        entry: entryPda,
      })
      .signers([wallet])
      .rpc();

    printSuccess("Tx Signature", tx);
  });

// ── SEIZE (SSS-2 only) ───────────────────────────────────────────────────────

program
  .command("seize <address>")
  .description("Seize tokens from a frozen account (SSS-2 only)")
  .requiredOption("--amount <amount>", "Amount to seize")
  .action(async (address, opts) => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);
    validateAddress(address);

    console.log(`\n⚡ Seizing ${opts.amount} tokens from ${address}...`);
    const tx = await prog.methods
      .seize(new anchor.BN(opts.amount))
      .accounts({
        seizer: wallet.publicKey,
        config: configPda,
      })
      .signers([wallet])
      .rpc();

    printSuccess("Tx Signature", tx);
  });

// ── SUPPLY ───────────────────────────────────────────────────────────────────

program
  .command("supply")
  .description("Show total minted supply")
  .action(async () => {
    const wallet = getWallet();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await getProgram(anchorWallet);
    const configPda = getConfigPda(wallet.publicKey);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = await (prog.account as any).stablecoinConfig.fetch(configPda);
    console.log(`\n💵 Total Minted Supply: ${config.mintedTotal.toString()}`);
    console.log(`   Minter Quota: ${config.minterQuota.toString() === "0" ? "Unlimited" : config.minterQuota.toString()}`);
  });

program.parse(process.argv);
