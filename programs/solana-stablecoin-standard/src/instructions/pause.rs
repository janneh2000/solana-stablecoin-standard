use anchor_lang::prelude::*;
use crate::state::StablecoinConfig;
use crate::errors::StablecoinError;

#[derive(Accounts)]
pub struct SetPause<'info> {
    pub authority: Signer<'info>,
    #[account(mut, seeds = [b"stablecoin", config.master_authority.as_ref()], bump = config.bump)]
    pub config: Account<'info, StablecoinConfig>,
}

pub fn pause_handler(ctx: Context<SetPause>) -> Result<()> {
    require!(
        ctx.accounts.authority.key() == ctx.accounts.config.master_authority
        || ctx.accounts.authority.key() == ctx.accounts.config.pauser,
        StablecoinError::Unauthorized
    );
    ctx.accounts.config.is_paused = true;
    msg!("Stablecoin paused");
    Ok(())
}

pub fn unpause_handler(ctx: Context<SetPause>) -> Result<()> {
    require!(
        ctx.accounts.authority.key() == ctx.accounts.config.master_authority
        || ctx.accounts.authority.key() == ctx.accounts.config.pauser,
        StablecoinError::Unauthorized
    );
    ctx.accounts.config.is_paused = false;
    msg!("Stablecoin unpaused");
    Ok(())
}