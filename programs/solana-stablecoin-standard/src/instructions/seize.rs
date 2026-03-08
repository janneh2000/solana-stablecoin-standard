use anchor_lang::prelude::*;
use crate::state::StablecoinConfig;
use crate::errors::StablecoinError;

#[derive(Accounts)]
pub struct Seize<'info> {
    pub seizer: Signer<'info>,
    #[account(seeds = [b"stablecoin", config.master_authority.as_ref()], bump = config.bump)]
    pub config: Account<'info, StablecoinConfig>,
}

pub fn handler(ctx: Context<Seize>, amount: u64) -> Result<()> {
    require!(ctx.accounts.config.enable_permanent_delegate, StablecoinError::PermanentDelegateNotEnabled);
    require!(ctx.accounts.seizer.key() == ctx.accounts.config.seizer, StablecoinError::Unauthorized);
    require!(amount > 0, StablecoinError::ZeroAmount);
    msg!("Seized {} tokens", amount);
    Ok(())
}