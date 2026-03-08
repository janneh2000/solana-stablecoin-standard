import { PublicKey, Keypair } from "@solana/web3.js";
export interface StablecoinConfigAccount {
    bump: number;
    name: string;
    symbol: string;
    uri: string;
    decimals: number;
    mint: PublicKey;
    masterAuthority: PublicKey;
    minter: PublicKey;
    burner: PublicKey;
    pauser: PublicKey;
    blacklister: PublicKey;
    seizer: PublicKey;
    minterQuota: bigint;
    mintedTotal: bigint;
    isPaused: boolean;
    enableTransferHook: boolean;
    enablePermanentDelegate: boolean;
    defaultAccountFrozen: boolean;
}
export interface InitializeParams {
    name: string;
    symbol: string;
    uri: string;
    decimals: number;
    minterQuota: bigint;
    enableTransferHook: boolean;
    enablePermanentDelegate: boolean;
    defaultAccountFrozen: boolean;
}
export interface CreateParams {
    preset?: "SSS_1" | "SSS_2";
    name: string;
    symbol: string;
    uri?: string;
    decimals?: number;
    authority: Keypair;
    minterQuota?: bigint;
    extensions?: {
        permanentDelegate?: boolean;
        transferHook?: boolean;
    };
}
export interface MintParams {
    recipient: PublicKey;
    amount: bigint;
    minter: Keypair;
}
export interface BlacklistParams {
    address: PublicKey;
    reason: string;
}
export interface UpdateRolesParams {
    newMinter?: PublicKey;
    newBurner?: PublicKey;
    newPauser?: PublicKey;
    newBlacklister?: PublicKey;
    newSeizer?: PublicKey;
    newMinterQuota?: bigint;
}
