# Operations Runbook

## Setup
```bash
export KEYPAIR_PATH=~/.config/solana/id.json
export RPC_URL=https://api.devnet.solana.com
```

## Initialize

### SSS-1 (Minimal)
```bash
sss-token init --preset sss-1 --name "My Stablecoin" --symbol "MUSD" --decimals 6
```

### SSS-2 (Compliant)
```bash
sss-token init --preset sss-2 --name "Compliant USD" --symbol "CUSD" --decimals 6
```

## Check Status
```bash
sss-token status
sss-token supply
```

## Minting
```bash
# Mint 1000 MUSD (with 6 decimals = 1,000,000 base units)
sss-token mint <recipient_address> 1000000
```

## Freeze / Thaw
```bash
sss-token freeze <address>
sss-token thaw <address>
```

## Emergency Controls
```bash
# Pause all operations
sss-token pause

# Resume operations
sss-token unpause
```

## SSS-2: Compliance Operations
```bash
# Add to blacklist
sss-token blacklist add <address> --reason "OFAC SDN match"

# Remove from blacklist
sss-token blacklist remove <address>

# Seize tokens from frozen account
sss-token seize <address> --amount 1000000
```

## Role Management
Use the TypeScript SDK for role updates:
```typescript
await stable.updateRoles({
  newMinter: newMinterPublicKey,
  newMinterQuota: 10_000_000n,
});
```

## Troubleshooting
| Error | Cause | Fix |
|-------|-------|-----|
| `IsPaused` | Token is paused | Run `sss-token unpause` |
| `Unauthorized` | Wrong signer | Check KEYPAIR_PATH |
| `ComplianceNotEnabled` | SSS-2 instruction on SSS-1 token | Re-initialize with `--preset sss-2` |
| `QuotaExceeded` | Minter quota hit | Update quota via `updateRoles` |
