use anchor_lang::prelude::*;

#[account]
#[derive(Debug)]
pub struct BlacklistEntry {
    pub bump: u8,
    pub stablecoin: Pubkey,
    pub address: Pubkey,
    pub reason: String,
    pub added_at: i64,
    pub added_by: Pubkey,
}

impl BlacklistEntry {
    pub const MAX_REASON_LEN: usize = 100;

    pub const fn space() -> usize {
        8 + 1 + 32 + 32 + (4 + Self::MAX_REASON_LEN) + 8 + 32
    }
}