# Program API Reference

## Program ID
`dvEcUT1zy7r1deDesnvmPvsJ8zmyASyYYaWpZF6xgmp`

## Instructions

### initialize
Initialize a new stablecoin.
- **Accounts**: authority (signer), config (PDA, init), system_program
- **Params**: name, symbol, uri, decimals, minter_quota, enable_transfer_hook, enable_permanent_delegate, default_account_frozen

### mint
Mint tokens to a recipient.
- **Accounts**: minter (signer), config (PDA)
- **Params**: amount (u64)
- **Errors**: IsPaused, Unauthorized, QuotaExceeded

### burn
Burn tokens.
- **Accounts**: burner (signer), config (PDA)
- **Params**: amount (u64)
- **Errors**: IsPaused, Unauthorized

### freeze_account
Freeze a token account.
- **Accounts**: authority (signer), config (PDA)
- **Errors**: Unauthorized

### thaw_account
Thaw a frozen token account.
- **Accounts**: authority (signer), config (PDA)
- **Errors**: Unauthorized

### pause
Pause all operations.
- **Accounts**: authority (signer), config (PDA, mut)
- **Errors**: Unauthorized

### unpause
Resume operations.
- **Accounts**: authority (signer), config (PDA, mut)
- **Errors**: Unauthorized

### update_roles
Update role assignments.
- **Accounts**: authority (signer), config (PDA, mut)
- **Params**: new_minter?, new_burner?, new_pauser?, new_blacklister?, new_seizer?, new_minter_quota?
- **Errors**: Unauthorized

### add_to_blacklist *(SSS-2)*
Add address to blacklist.
- **Accounts**: blacklister (signer), config (PDA), target, entry (PDA, init), system_program
- **Params**: reason (String)
- **Errors**: ComplianceNotEnabled, Unauthorized, ReasonTooLong

### remove_from_blacklist *(SSS-2)*
Remove address from blacklist.
- **Accounts**: blacklister (signer), config (PDA), target, entry (PDA, close)
- **Errors**: ComplianceNotEnabled, Unauthorized

### seize *(SSS-2)*
Seize tokens from a frozen account.
- **Accounts**: seizer (signer), config (PDA)
- **Params**: amount (u64)
- **Errors**: PermanentDelegateNotEnabled, Unauthorized

## Error Codes
| Code | Message |
|------|---------|
| 6000 | Unauthorized |
| 6001 | IsPaused |
| 6002 | NameTooLong |
| 6003 | SymbolTooLong |
| 6004 | UriTooLong |
| 6005 | ZeroAmount |
| 6006 | QuotaExceeded |
| 6007 | ComplianceNotEnabled |
| 6008 | PermanentDelegateNotEnabled |
| 6009 | AddressBlacklisted |
| 6010 | NotBlacklisted |
| 6011 | ReasonTooLong |
| 6012 | AccountNotFrozen |
| 6013 | CannotSeizeUnfrozen |
