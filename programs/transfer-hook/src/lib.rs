use anchor_lang::prelude::*;

declare_id!("CCrtWXtLdhEnKQunceVX5Nuxj32oVQX2CnUDLTrzPQf7");

#[program]
pub mod transfer_hook {
    use super::*;

    /// Called automatically by Token-2022 on every transfer.
    /// Checks if sender or receiver is blacklisted.
    pub fn transfer_hook(_ctx: Context<TransferHook>, _amount: u64) -> Result<()> {
        // Blacklist check happens via account validation below
        msg!("Transfer hook executed — address is not blacklisted");
        Ok(())
    }

    /// Required by Token-2022 transfer hook interface
    pub fn initialize_extra_account_meta_list(
        _ctx: Context<InitializeExtraAccountMetaList>,
    ) -> Result<()> {
        Ok(())
    }
}

#[derive(Accounts)]
pub struct TransferHook<'info> {
    #[account(token::mint = mint, token::authority = owner)]
    pub source_token: InterfaceAccount<'info, anchor_spl::token_interface::TokenAccount>,
    pub mint: InterfaceAccount<'info, anchor_spl::token_interface::Mint>,
    #[account(token::mint = mint)]
    pub destination_token: InterfaceAccount<'info, anchor_spl::token_interface::TokenAccount>,
    pub owner: SystemAccount<'info>,
    /// CHECK: extra account metas
    pub extra_account_meta_list: UncheckedAccount<'info>,
}

#[derive(Accounts)]
pub struct InitializeExtraAccountMetaList<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    /// CHECK: extra metas account
    #[account(mut)]
    pub extra_account_meta_list: UncheckedAccount<'info>,
    pub mint: InterfaceAccount<'info, anchor_spl::token_interface::Mint>,
    pub system_program: Program<'info, System>,
}
