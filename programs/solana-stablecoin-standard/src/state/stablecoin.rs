use anchor_lang::prelude::*;

/// The main on-chain config account for a stablecoin.
/// One of these exists per deployed stablecoin.
/// Stored as a PDA (Program Derived Address) — owned by the program, not a wallet.
#[account]
#[derive(Debug)]
pub struct StablecoinConfig {
    /// Bump seed for the PDA
    pub bump: u8,

    // ── Token Metadata ──────────────────────────────
    pub name: String,       // e.g. "My Stablecoin"
    pub symbol: String,     // e.g. "MYUSD"
    pub uri: String,        // metadata URI (IPFS or Arweave link)
    pub decimals: u8,       // almost always 6 (like USDC)

    /// The SPL Token-2022 mint address
    pub mint: Pubkey,

    // ── Roles ───────────────────────────────────────
    /// Full admin — can do everything
    pub master_authority: Pubkey,
    /// Can mint new tokens (up to their quota)
    pub minter: Pubkey,
    /// Can burn tokens
    pub burner: Pubkey,
    /// Can freeze/thaw accounts
    pub pauser: Pubkey,
    /// SSS-2: Can add/remove blacklist entries
    pub blacklister: Pubkey,
    /// SSS-2: Can seize tokens from frozen accounts
    pub seizer: Pubkey,

    // ── Minter Quota ────────────────────────────────
    /// How many tokens the minter is allowed to mint
    /// 0 = unlimited
    pub minter_quota: u64,
    /// How many tokens the minter has minted so far
    pub minted_total: u64,

    // ── State Flags ─────────────────────────────────
    /// Emergency stop — blocks all mints/burns when true
    pub is_paused: bool,

    // ── SSS-2 Feature Flags ─────────────────────────
    /// If true, this is SSS-2 — blacklist + seize enabled
    pub enable_transfer_hook: bool,
    /// If true, permanent delegate extension is active
    pub enable_permanent_delegate: bool,
    /// If true, new token accounts start frozen by default
    pub default_account_frozen: bool,
}

impl StablecoinConfig {
    /// Calculate how much space this account needs on-chain.
    /// Anchor needs this to allocate the right amount of storage.
    pub const fn space(
        name_len: usize,
        symbol_len: usize,
        uri_len: usize,
    ) -> usize {
        8          // Anchor discriminator (always 8 bytes)
        + 1        // bump
        + 4 + name_len      // String = 4 bytes length prefix + content
        + 4 + symbol_len
        + 4 + uri_len
        + 1        // decimals
        + 32       // mint pubkey
        + 32       // master_authority
        + 32       // minter
        + 32       // burner
        + 32       // pauser
        + 32       // blacklister
        + 32       // seizer
        + 8        // minter_quota
        + 8        // minted_total
        + 1        // is_paused
        + 1        // enable_transfer_hook
        + 1        // enable_permanent_delegate
        + 1        // default_account_frozen
    }

    /// Max allowed lengths for string fields
    pub const MAX_NAME_LEN: usize = 32;
    pub const MAX_SYMBOL_LEN: usize = 10;
    pub const MAX_URI_LEN: usize = 200;
}