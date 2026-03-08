use anchor_lang::prelude::*;
use crate::state::{StablecoinConfig, BlacklistEntry};
use crate::errors::StablecoinError;

#[derive(Accounts)]
#[instruction(reason: String)]
pub struct AddToBlacklist<'info> {
    #[account(mut)]
    pub blacklister: Signer<'info>,
    #[account(
        seeds = [b"stablecoin", config.master_authority.as_ref()],
        bump = config.bump
    )]
    pub config: Account<'info, StablecoinConfig>,
    /// CHECK: The address being blacklisted
    pub target: UncheckedAccount<'info>,
    #[account(
        init,
        payer = blacklister,
        space = BlacklistEntry::space(),
        seeds = [b"blacklist", config.key().as_ref(), target.key().as_ref()],
        bump,
    )]
    pub entry: Account<'info, BlacklistEntry>,
    pub system_program: Program<'info, System>,
}

pub fn add_handler(ctx: Context<AddToBlacklist>, reason: String) -> Result<()> {
    require!(ctx.accounts.config.enable_transfer_hook, StablecoinError::ComplianceNotEnabled);
    require!(ctx.accounts.blacklister.key() == ctx.accounts.config.blacklister, StablecoinError::Unauthorized);
    require!(reason.len() <= BlacklistEntry::MAX_REASON_LEN, StablecoinError::ReasonTooLong);

    let entry = &mut ctx.accounts.entry;
    entry.bump = ctx.bumps.entry;
    entry.stablecoin = ctx.accounts.config.key();
    entry.address = ctx.accounts.target.key();
    entry.reason = reason;
    entry.added_at = Clock::get()?.unix_timestamp;
    entry.added_by = ctx.accounts.blacklister.key();

    msg!("Added {} to blacklist", ctx.accounts.target.key());
    Ok(())
}

#[derive(Accounts)]
pub struct RemoveFromBlacklist<'info> {
    #[account(mut)]
    pub blacklister: Signer<'info>,
    #[account(
        seeds = [b"stablecoin", config.master_authority.as_ref()],
        bump = config.bump
    )]
    pub config: Account<'info, StablecoinConfig>,
    /// CHECK: The address being removed
    pub target: UncheckedAccount<'info>,
    #[account(
        mut,
        close = blacklister,
        seeds = [b"blacklist", config.key().as_ref(), target.key().as_ref()],
        bump = entry.bump,
    )]
    pub entry: Account<'info, BlacklistEntry>,
}

pub fn remove_handler(ctx: Context<RemoveFromBlacklist>) -> Result<()> {
    require!(ctx.accounts.config.enable_transfer_hook, StablecoinError::ComplianceNotEnabled);
    require!(ctx.accounts.blacklister.key() == ctx.accounts.config.blacklister, StablecoinError::Unauthorized);
    msg!("Removed {} from blacklist", ctx.accounts.target.key());
    Ok(())
}
