# TypeScript SDK Reference

## Installation
```bash
npm install @stbr/sss-token
```

## Presets
```typescript
import { SolanaStablecoin, Presets } from "@stbr/sss-token";

// SSS-1: Minimal
const stable = await SolanaStablecoin.create(connection, {
  preset: "SSS_1",
  name: "My Stablecoin",
  symbol: "MUSD",
  authority: adminKeypair,
});

// SSS-2: Compliant
const stable = await SolanaStablecoin.create(connection, {
  preset: "SSS_2",
  name: "Compliant USD",
  symbol: "CUSD",
  authority: adminKeypair,
});

// Custom config
const stable = await SolanaStablecoin.create(connection, {
  name: "Custom Stable",
  symbol: "CUSD",
  extensions: {
    permanentDelegate: true,
    transferHook: false,
  },
  authority: adminKeypair,
});
```

## Operations
```typescript
// Mint
await stable.mint({ recipient, amount: 1_000_000n, minter: adminKeypair });

// Freeze / Thaw
await stable.freeze(address);
await stable.thaw(address);

// Pause / Unpause
await stable.pause();
await stable.unpause();

// Update roles
await stable.updateRoles({
  newMinter: newMinterPublicKey,
  newMinterQuota: 10_000_000n,
});

// Read state
const config = await stable.getConfig();
console.log(config.name, config.isPaused, config.mintedTotal);
```

## SSS-2 Compliance
```typescript
// Blacklist
await stable.compliance.blacklistAdd(address, "OFAC SDN match");
await stable.compliance.blacklistRemove(address);

// Seize
await stable.compliance.seize(frozenAccount, 1_000_000n);
```
