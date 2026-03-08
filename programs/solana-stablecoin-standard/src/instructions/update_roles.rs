use anchor_lang::prelude::*;
use crate::state::StablecoinConfig;
use crate::errors::StablecoinError;

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct UpdateRolesParams {
    pub new_minter: Option<Pubkey>,
    pub new_burner: Option<Pubkey>,
    pub new_pauser: Option<Pubkey>,
    pub new_blacklister: Option<Pubkey>,
    pub new_seizer: Option<Pubkey>,
    pub new_minter_quota: Option<u64>,
}

#[derive(Accounts)]
pub struct UpdateRoles<'info> {
    pub authority: Signer<'info>,
    #[account(mut, seeds = [b"stablecoin", config.master_authority.as_ref()], bump = config.bump)]
    pub config: Account<'info, StablecoinConfig>,
}

pub fn handler(ctx: Context<UpdateRoles>, params: UpdateRolesParams) -> Result<()> {
    require!(ctx.accounts.authority.key() == ctx.accounts.config.master_authority, StablecoinError::Unauthorized);
    let config = &mut ctx.accounts.config;
    if let Some(v) = params.new_minter       { config.minter = v; }
    if let Some(v) = params.new_burner       { config.burner = v; }
    if let Some(v) = params.new_pauser       { config.pauser = v; }
    if let Some(v) = params.new_blacklister  { config.blacklister = v; }
    if let Some(v) = params.new_seizer       { config.seizer = v; }
    if let Some(v) = params.new_minter_quota { config.minter_quota = v; }
    msg!("Roles updated");
    Ok(())
}