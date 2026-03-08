use anchor_lang::prelude::*;
use crate::state::StablecoinConfig;
use crate::errors::StablecoinError;

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct InitializeParams {
    pub name: String,
    pub symbol: String,
    pub uri: String,
    pub decimals: u8,
    pub minter_quota: u64,
    pub enable_transfer_hook: bool,
    pub enable_permanent_delegate: bool,
    pub default_account_frozen: bool,
}

#[derive(Accounts)]
#[instruction(params: InitializeParams)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        init,
        payer = authority,
        space = StablecoinConfig::space(
            params.name.len(),
            params.symbol.len(),
            params.uri.len(),
        ),
        seeds = [b"stablecoin", authority.key().as_ref()],
        bump,
    )]
    pub config: Account<'info, StablecoinConfig>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<Initialize>, params: InitializeParams) -> Result<()> {
    require!(params.name.len() <= StablecoinConfig::MAX_NAME_LEN, StablecoinError::NameTooLong);
    require!(params.symbol.len() <= StablecoinConfig::MAX_SYMBOL_LEN, StablecoinError::SymbolTooLong);
    require!(params.uri.len() <= StablecoinConfig::MAX_URI_LEN, StablecoinError::UriTooLong);

    let config = &mut ctx.accounts.config;
    config.bump = ctx.bumps.config;
    config.name = params.name;
    config.symbol = params.symbol;
    config.uri = params.uri;
    config.decimals = params.decimals;
    config.master_authority = ctx.accounts.authority.key();
    config.minter = ctx.accounts.authority.key();
    config.burner = ctx.accounts.authority.key();
    config.pauser = ctx.accounts.authority.key();
    config.blacklister = ctx.accounts.authority.key();
    config.seizer = ctx.accounts.authority.key();
    config.minter_quota = params.minter_quota;
    config.minted_total = 0;
    config.is_paused = false;
    config.enable_transfer_hook = params.enable_transfer_hook;
    config.enable_permanent_delegate = params.enable_permanent_delegate;
    config.default_account_frozen = params.default_account_frozen;
    // Note: mint pubkey will be added once we integrate Token-2022
    config.mint = Pubkey::default();

    msg!("Stablecoin initialized: {} ({})", config.name, config.symbol);
    Ok(())
}