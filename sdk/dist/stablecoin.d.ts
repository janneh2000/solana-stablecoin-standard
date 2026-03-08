import { Connection, PublicKey, Keypair } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import { CreateParams, MintParams, UpdateRolesParams, StablecoinConfigAccount } from "./types";
import { Presets } from "./presets";
export declare class ComplianceClient {
    private program;
    private configPda;
    private authority;
    constructor(program: anchor.Program, configPda: PublicKey, authority: Keypair);
    blacklistAdd(address: PublicKey, reason: string): Promise<string>;
    blacklistRemove(address: PublicKey): Promise<string>;
    seize(frozenAccount: PublicKey, amount: bigint): Promise<string>;
}
export declare class SolanaStablecoin {
    private program;
    private configPda;
    private authority;
    readonly preset: Presets | "custom";
    compliance: ComplianceClient;
    private constructor();
    static create(connection: Connection, params: CreateParams): Promise<SolanaStablecoin>;
    mint(params: MintParams): Promise<string>;
    freeze(address: PublicKey): Promise<string>;
    thaw(address: PublicKey): Promise<string>;
    pause(): Promise<string>;
    unpause(): Promise<string>;
    updateRoles(params: UpdateRolesParams): Promise<string>;
    getConfig(): Promise<StablecoinConfigAccount>;
    getConfigAddress(): PublicKey;
}
