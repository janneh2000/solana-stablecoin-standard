# SSS-1: Minimal Stablecoin Standard

## Overview
SSS-1 is the minimal stablecoin standard for Solana. It provides everything needed for a functional stablecoin with no compliance overhead.

## Use Cases
- DAO treasury tokens
- Internal settlement tokens
- Ecosystem reward tokens
- Testnet/devnet stablecoins

## Features
- Mint authority with per-minter quotas
- Freeze authority (reactive compliance)
- Token metadata (name, symbol, URI)
- Emergency pause / unpause
- Role-based access control
- No blacklist, no transfer hook, no permanent delegate

## Roles
| Role | Permissions |
|------|------------|
| master_authority | Full admin, can update all roles |
| minter | Mint tokens up to quota (0 = unlimited) |
| burner | Burn tokens |
| pauser | Freeze/thaw accounts, pause/unpause |

## Initialization
```typescript
const stable = await SolanaStablecoin.create(connection, {
  preset: "SSS_1",
  name: "My Stablecoin",
  symbol: "MUSD",
  decimals: 6,
  authority: adminKeypair,
});
```

## CLI
```bash
sss-token init --preset sss-1 --name "My Stablecoin" --symbol "MUSD"
```

## Security Model
- No single key controls everything
- Freeze is reactive — operators freeze after detecting issues
- Pause is a circuit breaker for emergencies
- Minter quotas prevent unlimited minting
