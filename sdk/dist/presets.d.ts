import { InitializeParams } from "./types";
export declare enum Presets {
    SSS_1 = "SSS_1",
    SSS_2 = "SSS_2"
}
/**
 * SSS-1: Minimal Stablecoin
 * Mint + freeze + metadata. Nothing more.
 * For DAOs, internal tokens, ecosystem settlement.
 */
export declare const SSS1_PRESET: Partial<InitializeParams>;
/**
 * SSS-2: Compliant Stablecoin
 * SSS-1 + permanent delegate + transfer hook + blacklist enforcement.
 * For regulated stablecoins — USDC/USDT class.
 */
export declare const SSS2_PRESET: Partial<InitializeParams>;
export declare function getPresetParams(preset: Presets): Partial<InitializeParams>;
