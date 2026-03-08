# Solana Stablecoin Standard (SSS)

A modular, production-ready open-source SDK for issuing stablecoins on Solana using Token-2022 extensions.

## Program IDs (Devnet)
- **SSS Token:** `dvEcUT1zy7r1deDesnvmPvsJ8zmyASyYYaWpZF6xgmp`
- **Transfer Hook:** `gXnMAoM9Mf991cEp1J4w9jMDLNDH2kXMKXDyF4VMcsM`

## Quick Start

### CLI
```bash
npm install -g sss-token
sss-token init --preset sss-1 --name "My Stablecoin" --symbol "MUSD"
sss-token mint <recipient> 1000000
sss-token status
```

### TypeScript SDK
```typescript
import { SolanaStablecoin, Presets } from "@stbr/sss-token";

const stable = await SolanaStablecoin.create(connection, {
  preset: "SSS_2",
  name: "My Stablecoin",
  symbol: "MYUSD",
  decimals: 6,
  authority: adminKeypair,
});

await stable.mint({ recipient, amount: 1_000_000n, minter });
await stable.compliance.blacklistAdd(address, "OFAC match");
```

## Preset Comparison

| Feature | SSS-1 | SSS-2 |
|---------|-------|-------|
| Mint / Burn | ✅ | ✅ |
| Freeze / Thaw | ✅ | ✅ |
| Pause / Unpause | ✅ | ✅ |
| Role Management | ✅ | ✅ |
| Blacklist Enforcement | ❌ | ✅ |
| Permanent Delegate | ❌ | ✅ |
| Transfer Hook | ❌ | ✅ |
| Token Seizure | ❌ | ✅ |

## Architecture
```
Layer 3 — Standards
  SSS-1 (Minimal)      SSS-2 (Compliant)
       │                     │
Layer 2 — Modules
  Compliance Module    Transfer Hook
       │                     │
Layer 1 — Base SDK
  Token-2022 + Role Management + CLI + TypeScript SDK
```

## Repository Structure
```
programs/
  sss-token/          ← Main Anchor program
  transfer-hook/      ← Blacklist enforcement hook
sdk/                  ← TypeScript SDK (@stbr/sss-token)
cli/                  ← sss-token CLI
tests/                ← Integration tests
docs/                 ← Documentation
```
