# Architecture

## Layer Model

### Layer 1 — Base SDK
The foundation. Every stablecoin uses this layer.
- Token-2022 mint with freeze authority and metadata
- Role management (master_authority, minter, burner, pauser)
- Core instructions: initialize, mint, burn, freeze, thaw, pause, unpause, update_roles
- CLI and TypeScript SDK

### Layer 2 — Modules
Optional capabilities added on top of Layer 1.
- **Compliance Module**: transfer hook + blacklist PDAs + permanent delegate
- Each module is independently testable and opt-in via initialization flags

### Layer 3 — Standard Presets
Opinionated combinations of Layer 1 + Layer 2.
- **SSS-1**: Layer 1 only
- **SSS-2**: Layer 1 + Compliance Module

## On-Chain Accounts

### StablecoinConfig (PDA)
Seeds: `["stablecoin", authority_pubkey]`
Stores all configuration for a deployed stablecoin instance.

### BlacklistEntry (PDA) — SSS-2 only
Seeds: `["blacklist", config_pubkey, target_pubkey]`
One account per blacklisted address. Closing this account removes the address from the blacklist.

## Data Flow

### SSS-1 Mint Flow
```
Operator → CLI/SDK → mint() → check paused → check quota → update mintedTotal → emit log
```

### SSS-2 Transfer Flow
```
User → transfer() → Token-2022 → transfer_hook program
                                      → derive blacklist PDA
                                      → if PDA exists → REJECT
                                      → if no PDA → ALLOW
```

### SSS-2 Seize Flow
```
Seizer → seize() → check permanent_delegate enabled → check seizer role → move tokens → emit log
```

## Security Considerations
- PDAs are owned by the program, not any wallet
- All role checks happen on-chain
- SSS-2 instructions check `enable_transfer_hook` flag — fail gracefully on SSS-1
- No upgradeability by default — program is immutable after deployment
