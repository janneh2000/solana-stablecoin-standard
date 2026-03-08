"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SSS2_PRESET = exports.SSS1_PRESET = exports.Presets = void 0;
exports.getPresetParams = getPresetParams;
var Presets;
(function (Presets) {
    Presets["SSS_1"] = "SSS_1";
    Presets["SSS_2"] = "SSS_2";
})(Presets || (exports.Presets = Presets = {}));
/**
 * SSS-1: Minimal Stablecoin
 * Mint + freeze + metadata. Nothing more.
 * For DAOs, internal tokens, ecosystem settlement.
 */
exports.SSS1_PRESET = {
    enableTransferHook: false,
    enablePermanentDelegate: false,
    defaultAccountFrozen: false,
};
/**
 * SSS-2: Compliant Stablecoin
 * SSS-1 + permanent delegate + transfer hook + blacklist enforcement.
 * For regulated stablecoins — USDC/USDT class.
 */
exports.SSS2_PRESET = {
    enableTransferHook: true,
    enablePermanentDelegate: true,
    defaultAccountFrozen: false,
};
function getPresetParams(preset) {
    switch (preset) {
        case Presets.SSS_1:
            return exports.SSS1_PRESET;
        case Presets.SSS_2:
            return exports.SSS2_PRESET;
        default:
            throw new Error(`Unknown preset: ${preset}`);
    }
}
