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
exports.DEFAULT_RPC = exports.SSS_PROGRAM_ID = void 0;
exports.getConnection = getConnection;
exports.getWallet = getWallet;
const web3_js_1 = require("@solana/web3.js");
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
exports.SSS_PROGRAM_ID = "dvEcUT1zy7r1deDesnvmPvsJ8zmyASyYYaWpZF6xgmp";
exports.DEFAULT_RPC = "https://api.devnet.solana.com";
function getConnection() {
    const rpc = process.env.RPC_URL ?? exports.DEFAULT_RPC;
    return new web3_js_1.Connection(rpc, "confirmed");
}
function getWallet() {
    const keyPath = process.env.KEYPAIR_PATH ??
        path.join(os.homedir(), ".config/solana/id.json");
    if (!fs.existsSync(keyPath)) {
        console.error(`❌ Keypair not found at ${keyPath}`);
        console.error(`   Set KEYPAIR_PATH env var or create ~/.config/solana/id.json`);
        process.exit(1);
    }
    const raw = JSON.parse(fs.readFileSync(keyPath, "utf-8"));
    return web3_js_1.Keypair.fromSecretKey(Uint8Array.from(raw));
}
