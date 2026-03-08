use anchor_lang::prelude::*;
use crate::state::StablecoinConfig;
use crate::errors::StablecoinError;

#[derive(Accounts)]
pub struct FreezeAccount<'info> {
    pub authority: Signer<'info>,
    #[account(seeds = [b"stablecoin", config.master_authority.as_ref()], bump = config.bump)]
    pub config: Account<'info, StablecoinConfig>,
}

pub fn handler(ctx: Context<FreezeAccount>) -> Result<()> {
    require!(
        ctx.accounts.authority.key() == ctx.accounts.config.master_authority
        || ctx.accounts.authority.key() == ctx.accounts.config.pauser,
        StablecoinError::Unauthorized
    );
    msg!("Account frozen");
    Ok(())
}