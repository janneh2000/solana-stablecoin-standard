# SSS-2: Compliant Stablecoin Standard

## Overview
SSS-2 is the regulated stablecoin standard. Built on SSS-1, it adds proactive compliance features required by regulators — on-chain blacklist enforcement and token seizure capabilities.

## Use Cases
- Regulated fiat-backed stablecoins (USDC/USDT class)
- Institutional settlement tokens
- GENIUS Act compliant issuances
- Any token where regulators expect on-chain sanctions enforcement

## Features
All SSS-1 features, plus:
- On-chain blacklist (PDA per blacklisted address)
- Transfer hook — checks every transfer against blacklist
- Permanent delegate — enables token seizure
- Seize instruction — moves tokens from frozen accounts to treasury
- Audit trail via on-chain events

## Additional Roles
| Role | Permissions |
|------|------------|
| blacklister | Add/remove blacklist entries |
| seizer | Seize tokens from frozen accounts |

## Initialization
```typescript
const stable = await SolanaStablecoin.create(connection, {
  preset: "SSS_2",
  name: "Compliant USD",
  symbol: "CUSD",
  decimals: 6,
  authority: adminKeypair,
});
```

## Compliance Operations
```typescript
// Blacklist a sanctioned address
await stable.compliance.blacklistAdd(address, "OFAC SDN match");

// Seize tokens from frozen account
await stable.compliance.seize(frozenAccount, amount);

// Remove from blacklist after review
await stable.compliance.blacklistRemove(address);
```

## CLI
```bash
sss-token init --preset sss-2 --name "Compliant USD" --symbol "CUSD"
sss-token blacklist add <address> --reason "OFAC match"
sss-token seize <address> --amount 1000000
```

## Feature Gating
SSS-2 instructions fail gracefully on SSS-1 tokens:
```
Error: This instruction requires SSS-2 (compliance module not enabled)
```

## Security Model
- Blacklist is proactive — every transfer is checked
- Permanent delegate enables seizure without account holder cooperation
- Blacklister and seizer are separate roles — no single key can both blacklist and seize
- All compliance actions emit on-chain logs for audit trail
