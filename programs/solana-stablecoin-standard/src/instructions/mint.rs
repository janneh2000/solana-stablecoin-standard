use anchor_lang::prelude::*;
use crate::state::StablecoinConfig;
use crate::errors::StablecoinError;

#[derive(Accounts)]
pub struct MintTokens<'info> {
    pub minter: Signer<'info>,
    #[account(mut, seeds = [b"stablecoin", config.master_authority.as_ref()], bump = config.bump)]
    pub config: Account<'info, StablecoinConfig>,
}

pub fn handler(ctx: Context<MintTokens>, amount: u64) -> Result<()> {
    require!(!ctx.accounts.config.is_paused, StablecoinError::IsPaused);
    require!(amount > 0, StablecoinError::ZeroAmount);
    require!(ctx.accounts.minter.key() == ctx.accounts.config.minter, StablecoinError::Unauthorized);

    let config = &mut ctx.accounts.config;
    if config.minter_quota > 0 {
        require!(config.minted_total + amount <= config.minter_quota, StablecoinError::QuotaExceeded);
    }
    config.minted_total += amount;
    msg!("Minted {} tokens", amount);
    Ok(())
}