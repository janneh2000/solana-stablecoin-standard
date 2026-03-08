import { InitializeParams } from "./types";

export enum Presets {
  SSS_1 = "SSS_1",
  SSS_2 = "SSS_2",
}

/**
 * SSS-1: Minimal Stablecoin
 * Mint + freeze + metadata. Nothing more.
 * For DAOs, internal tokens, ecosystem settlement.
 */
export const SSS1_PRESET: Partial<InitializeParams> = {
  enableTransferHook: false,
  enablePermanentDelegate: false,
  defaultAccountFrozen: false,
};

/**
 * SSS-2: Compliant Stablecoin
 * SSS-1 + permanent delegate + transfer hook + blacklist enforcement.
 * For regulated stablecoins — USDC/USDT class.
 */
export const SSS2_PRESET: Partial<InitializeParams> = {
  enableTransferHook: true,
  enablePermanentDelegate: true,
  defaultAccountFrozen: false,
};

export function getPresetParams(preset: Presets): Partial<InitializeParams> {
  switch (preset) {
    case Presets.SSS_1:
      return SSS1_PRESET;
    case Presets.SSS_2:
      return SSS2_PRESET;
    default:
      throw new Error(`Unknown preset: ${preset}`);
  }
}
