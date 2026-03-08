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
exports.SolanaStablecoin = exports.ComplianceClient = void 0;
const web3_js_1 = require("@solana/web3.js");
const anchor = __importStar(require("@coral-xyz/anchor"));
const presets_1 = require("./presets");
const SSS_PROGRAM_ID = new web3_js_1.PublicKey("dvEcUT1zy7r1deDesnvmPvsJ8zmyASyYYaWpZF6xgmp");
class ComplianceClient {
    constructor(program, configPda, authority) {
        this.program = program;
        this.configPda = configPda;
        this.authority = authority;
    }
    async blacklistAdd(address, reason) {
        const [entryPda] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("blacklist"), this.configPda.toBuffer(), address.toBuffer()], SSS_PROGRAM_ID);
        const tx = await this.program.methods
            .addToBlacklist(reason)
            .accounts({
            blacklister: this.authority.publicKey,
            config: this.configPda,
            target: address,
            entry: entryPda,
            systemProgram: web3_js_1.SystemProgram.programId,
        })
            .signers([this.authority])
            .rpc();
        console.log(`✅ Blacklisted ${address.toBase58()} — reason: ${reason}`);
        return tx;
    }
    async blacklistRemove(address) {
        const [entryPda] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("blacklist"), this.configPda.toBuffer(), address.toBuffer()], SSS_PROGRAM_ID);
        const tx = await this.program.methods
            .removeFromBlacklist()
            .accounts({
            blacklister: this.authority.publicKey,
            config: this.configPda,
            target: address,
            entry: entryPda,
        })
            .signers([this.authority])
            .rpc();
        console.log(`✅ Removed ${address.toBase58()} from blacklist`);
        return tx;
    }
    async seize(frozenAccount, amount) {
        const tx = await this.program.methods
            .seize(new anchor.BN(amount.toString()))
            .accounts({
            seizer: this.authority.publicKey,
            config: this.configPda,
        })
            .signers([this.authority])
            .rpc();
        console.log(`✅ Seized ${amount} tokens from ${frozenAccount.toBase58()}`);
        return tx;
    }
}
exports.ComplianceClient = ComplianceClient;
class SolanaStablecoin {
    constructor(program, configPda, authority, preset) {
        this.program = program;
        this.configPda = configPda;
        this.authority = authority;
        this.preset = preset;
        this.compliance = new ComplianceClient(program, configPda, authority);
    }
    static async create(connection, params) {
        const wallet = new anchor.Wallet(params.authority);
        const provider = new anchor.AnchorProvider(connection, wallet, {
            commitment: "confirmed",
        });
        const idl = await anchor.Program.fetchIdl(SSS_PROGRAM_ID, provider);
        if (!idl)
            throw new Error("Could not fetch IDL from program");
        const program = new anchor.Program(idl, provider);
        const [configPda] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("stablecoin"), params.authority.publicKey.toBuffer()], SSS_PROGRAM_ID);
        // Resolve preset or custom extension flags
        let enableTransferHook = false;
        let enablePermanentDelegate = false;
        if (params.preset) {
            // Map string literal to Presets enum
            const presetEnum = params.preset === "SSS_1" ? presets_1.Presets.SSS_1 : presets_1.Presets.SSS_2;
            const p = (0, presets_1.getPresetParams)(presetEnum);
            enableTransferHook = p.enableTransferHook ?? false;
            enablePermanentDelegate = p.enablePermanentDelegate ?? false;
        }
        else {
            enableTransferHook = params.extensions?.transferHook ?? false;
            enablePermanentDelegate = params.extensions?.permanentDelegate ?? false;
        }
        const initParams = {
            name: params.name,
            symbol: params.symbol,
            uri: params.uri ?? "",
            decimals: params.decimals ?? 6,
            minterQuota: params.minterQuota ?? BigInt(0),
            enableTransferHook,
            enablePermanentDelegate,
            defaultAccountFrozen: false,
        };
        await program.methods
            .initialize({
            name: initParams.name,
            symbol: initParams.symbol,
            uri: initParams.uri,
            decimals: initParams.decimals,
            minterQuota: new anchor.BN(initParams.minterQuota.toString()),
            enableTransferHook: initParams.enableTransferHook,
            enablePermanentDelegate: initParams.enablePermanentDelegate,
            defaultAccountFrozen: initParams.defaultAccountFrozen,
        })
            .accounts({
            authority: params.authority.publicKey,
            config: configPda,
            systemProgram: web3_js_1.SystemProgram.programId,
        })
            .signers([params.authority])
            .rpc();
        console.log(`✅ Stablecoin ${params.name} (${params.symbol}) initialized`);
        console.log(`   Config PDA: ${configPda.toBase58()}`);
        const presetValue = params.preset === "SSS_1"
            ? presets_1.Presets.SSS_1
            : params.preset === "SSS_2"
                ? presets_1.Presets.SSS_2
                : "custom";
        return new SolanaStablecoin(program, configPda, params.authority, presetValue);
    }
    async mint(params) {
        const tx = await this.program.methods
            .mint(new anchor.BN(params.amount.toString()))
            .accounts({
            minter: params.minter.publicKey,
            config: this.configPda,
        })
            .signers([params.minter])
            .rpc();
        console.log(`✅ Minted ${params.amount} tokens to ${params.recipient.toBase58()}`);
        return tx;
    }
    async freeze(address) {
        const tx = await this.program.methods
            .freezeAccount()
            .accounts({
            authority: this.authority.publicKey,
            config: this.configPda,
        })
            .signers([this.authority])
            .rpc();
        console.log(`✅ Frozen: ${address.toBase58()}`);
        return tx;
    }
    async thaw(address) {
        const tx = await this.program.methods
            .thawAccount()
            .accounts({
            authority: this.authority.publicKey,
            config: this.configPda,
        })
            .signers([this.authority])
            .rpc();
        console.log(`✅ Thawed: ${address.toBase58()}`);
        return tx;
    }
    async pause() {
        const tx = await this.program.methods
            .pause()
            .accounts({
            authority: this.authority.publicKey,
            config: this.configPda,
        })
            .signers([this.authority])
            .rpc();
        console.log(`⏸️  Stablecoin paused`);
        return tx;
    }
    async unpause() {
        const tx = await this.program.methods
            .unpause()
            .accounts({
            authority: this.authority.publicKey,
            config: this.configPda,
        })
            .signers([this.authority])
            .rpc();
        console.log(`▶️  Stablecoin unpaused`);
        return tx;
    }
    async updateRoles(params) {
        const tx = await this.program.methods
            .updateRoles({
            newMinter: params.newMinter ?? null,
            newBurner: params.newBurner ?? null,
            newPauser: params.newPauser ?? null,
            newBlacklister: params.newBlacklister ?? null,
            newSeizer: params.newSeizer ?? null,
            newMinterQuota: params.newMinterQuota
                ? new anchor.BN(params.newMinterQuota.toString())
                : null,
        })
            .accounts({
            authority: this.authority.publicKey,
            config: this.configPda,
        })
            .signers([this.authority])
            .rpc();
        console.log(`✅ Roles updated`);
        return tx;
    }
    // Use any type since IDL shape varies at runtime
    async getConfig() {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const accounts = this.program.account;
        const raw = await accounts.stablecoinConfig.fetch(this.configPda);
        return raw;
    }
    getConfigAddress() {
        return this.configPda;
    }
}
exports.SolanaStablecoin = SolanaStablecoin;
