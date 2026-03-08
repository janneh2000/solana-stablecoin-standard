#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const web3_js_1 = require("@solana/web3.js");
const anchor = __importStar(require("@coral-xyz/anchor"));
const config_1 = require("./config");
const utils_1 = require("./utils");
const program = new commander_1.Command();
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
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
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
        systemProgram: web3_js_1.SystemProgram.programId,
    })
        .signers([wallet])
        .rpc();
    (0, utils_1.printSuccess)("Config PDA", configPda.toBase58());
    (0, utils_1.printSuccess)("Tx Signature", tx);
});
// ── STATUS ───────────────────────────────────────────────────────────────────
program
    .command("status")
    .description("Show stablecoin status")
    .action(async () => {
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = await prog.account.stablecoinConfig.fetch(configPda);
    console.log("\n📊 Stablecoin Status");
    console.log("─".repeat(50));
    (0, utils_1.printTable)({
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
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    const recipientKey = (0, utils_1.validateAddress)(recipient);
    console.log(`\n💰 Minting ${amount} tokens to ${recipientKey.toBase58()}...`);
    const tx = await prog.methods
        .mint(new anchor.BN(amount))
        .accounts({
        minter: wallet.publicKey,
        config: configPda,
    })
        .signers([wallet])
        .rpc();
    (0, utils_1.printSuccess)("Tx Signature", tx);
});
// ── FREEZE / THAW ────────────────────────────────────────────────────────────
program
    .command("freeze <address>")
    .description("Freeze a token account")
    .action(async (address) => {
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    (0, utils_1.validateAddress)(address);
    console.log(`\n🧊 Freezing ${address}...`);
    const tx = await prog.methods
        .freezeAccount()
        .accounts({ authority: wallet.publicKey, config: configPda })
        .signers([wallet])
        .rpc();
    (0, utils_1.printSuccess)("Tx Signature", tx);
});
program
    .command("thaw <address>")
    .description("Thaw a frozen token account")
    .action(async (address) => {
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    (0, utils_1.validateAddress)(address);
    console.log(`\n🔥 Thawing ${address}...`);
    const tx = await prog.methods
        .thawAccount()
        .accounts({ authority: wallet.publicKey, config: configPda })
        .signers([wallet])
        .rpc();
    (0, utils_1.printSuccess)("Tx Signature", tx);
});
// ── PAUSE / UNPAUSE ──────────────────────────────────────────────────────────
program
    .command("pause")
    .description("Pause all stablecoin operations (emergency stop)")
    .action(async () => {
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    console.log(`\n⏸️  Pausing stablecoin...`);
    const tx = await prog.methods
        .pause()
        .accounts({ authority: wallet.publicKey, config: configPda })
        .signers([wallet])
        .rpc();
    (0, utils_1.printSuccess)("Tx Signature", tx);
});
program
    .command("unpause")
    .description("Resume stablecoin operations")
    .action(async () => {
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    console.log(`\n▶️  Unpausing stablecoin...`);
    const tx = await prog.methods
        .unpause()
        .accounts({ authority: wallet.publicKey, config: configPda })
        .signers([wallet])
        .rpc();
    (0, utils_1.printSuccess)("Tx Signature", tx);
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
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    const target = (0, utils_1.validateAddress)(address);
    const [entryPda] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("blacklist"), configPda.toBuffer(), target.toBuffer()], prog.programId);
    console.log(`\n🚫 Blacklisting ${address}...`);
    console.log(`   Reason: ${opts.reason}`);
    const tx = await prog.methods
        .addToBlacklist(opts.reason)
        .accounts({
        blacklister: wallet.publicKey,
        config: configPda,
        target,
        entry: entryPda,
        systemProgram: web3_js_1.SystemProgram.programId,
    })
        .signers([wallet])
        .rpc();
    (0, utils_1.printSuccess)("Tx Signature", tx);
});
blacklist
    .command("remove <address>")
    .description("Remove address from blacklist")
    .action(async (address) => {
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    const target = (0, utils_1.validateAddress)(address);
    const [entryPda] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("blacklist"), configPda.toBuffer(), target.toBuffer()], prog.programId);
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
    (0, utils_1.printSuccess)("Tx Signature", tx);
});
// ── SEIZE (SSS-2 only) ───────────────────────────────────────────────────────
program
    .command("seize <address>")
    .description("Seize tokens from a frozen account (SSS-2 only)")
    .requiredOption("--amount <amount>", "Amount to seize")
    .action(async (address, opts) => {
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    (0, utils_1.validateAddress)(address);
    console.log(`\n⚡ Seizing ${opts.amount} tokens from ${address}...`);
    const tx = await prog.methods
        .seize(new anchor.BN(opts.amount))
        .accounts({
        seizer: wallet.publicKey,
        config: configPda,
    })
        .signers([wallet])
        .rpc();
    (0, utils_1.printSuccess)("Tx Signature", tx);
});
// ── SUPPLY ───────────────────────────────────────────────────────────────────
program
    .command("supply")
    .description("Show total minted supply")
    .action(async () => {
    const wallet = (0, config_1.getWallet)();
    const anchorWallet = new anchor.Wallet(wallet);
    const prog = await (0, utils_1.getProgram)(anchorWallet);
    const configPda = (0, utils_1.getConfigPda)(wallet.publicKey);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config = await prog.account.stablecoinConfig.fetch(configPda);
    console.log(`\n💵 Total Minted Supply: ${config.mintedTotal.toString()}`);
    console.log(`   Minter Quota: ${config.minterQuota.toString() === "0" ? "Unlimited" : config.minterQuota.toString()}`);
});
program.parse(process.argv);
