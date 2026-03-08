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
exports.validateAddress = validateAddress;
exports.getConfigPda = getConfigPda;
exports.getProgram = getProgram;
exports.printSuccess = printSuccess;
exports.printTable = printTable;
const web3_js_1 = require("@solana/web3.js");
const config_1 = require("./config");
const anchor = __importStar(require("@coral-xyz/anchor"));
function validateAddress(address) {
    try {
        return new web3_js_1.PublicKey(address);
    }
    catch {
        console.error(`❌ Invalid Solana address: ${address}`);
        process.exit(1);
    }
}
function getConfigPda(authority) {
    const [pda] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("stablecoin"), authority.toBuffer()], new web3_js_1.PublicKey(config_1.SSS_PROGRAM_ID));
    return pda;
}
async function getProgram(wallet) {
    const connection = (0, config_1.getConnection)();
    const provider = new anchor.AnchorProvider(connection, wallet, {
        commitment: "confirmed",
    });
    const programId = new web3_js_1.PublicKey(config_1.SSS_PROGRAM_ID);
    const idl = await anchor.Program.fetchIdl(programId, provider);
    if (!idl) {
        console.error("❌ Could not fetch IDL. Is the program deployed?");
        process.exit(1);
    }
    return new anchor.Program(idl, provider);
}
function printSuccess(label, value) {
    console.log(`✅ ${label}: ${value}`);
}
function printTable(rows) {
    const maxKey = Math.max(...Object.keys(rows).map((k) => k.length));
    for (const [k, v] of Object.entries(rows)) {
        console.log(`  ${k.padEnd(maxKey)} : ${v}`);
    }
}
