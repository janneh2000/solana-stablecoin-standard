use anchor_lang::prelude::*;

#[error_code]
pub enum StablecoinError {
    // ── General ─────────────────────────────────────
    #[msg("This operation is not authorized for your role")]
    Unauthorized,

    #[msg("The stablecoin is currently paused")]
    IsPaused,

    #[msg("Name too long (max 32 characters)")]
    NameTooLong,

    #[msg("Symbol too long (max 10 characters)")]
    SymbolTooLong,

    #[msg("URI too long (max 200 characters)")]
    UriTooLong,

    #[msg("Amount must be greater than zero")]
    ZeroAmount,

    // ── Minter Quota ────────────────────────────────
    #[msg("This mint would exceed the minter's quota")]
    QuotaExceeded,

    // ── SSS-2 Feature Gating ────────────────────────
    /// This is the key SSS-2 guard — if you try to blacklist
    /// on an SSS-1 token, you get this clear error
    #[msg("This instruction requires SSS-2 (compliance module not enabled)")]
    ComplianceNotEnabled,

    #[msg("This instruction requires the permanent delegate extension")]
    PermanentDelegateNotEnabled,

    // ── Blacklist ────────────────────────────────────
    #[msg("This address is blacklisted and cannot transact")]
    AddressBlacklisted,

    #[msg("Address is not on the blacklist")]
    NotBlacklisted,

    #[msg("Blacklist reason too long (max 100 characters)")]
    ReasonTooLong,

    // ── Freeze/Seize ────────────────────────────────
    #[msg("Account must be frozen before it can be seized")]
    AccountNotFrozen,

    #[msg("Cannot seize from an unfrozen account")]
    CannotSeizeUnfrozen,
}