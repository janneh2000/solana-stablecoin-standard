# Compliance Guide

## Overview
SSS-2 implements on-chain compliance controls aligned with regulatory expectations
for regulated stablecoins, including considerations from the GENIUS Act.

## On-Chain Blacklist
Each blacklisted address has a dedicated PDA storing:
- The blacklisted address
- Reason for blacklisting (e.g. "OFAC SDN match")
- Timestamp of when it was added
- Who added it (for audit trail)

## Transfer Hook
Every token transfer on an SSS-2 token invokes the transfer hook program, which:
1. Derives the blacklist PDA for the sender
2. Derives the blacklist PDA for the receiver
3. Rejects the transfer if either PDA exists

This means blacklisted addresses cannot send or receive tokens.

## Token Seizure
The permanent delegate extension gives the seizer role authority to move tokens
from any account without the holder's cooperation. This is used to:
- Recover tokens from sanctioned accounts
- Return stolen funds
- Comply with court orders

## Audit Trail
All compliance actions emit on-chain logs:
- `add_to_blacklist`: logs address + reason
- `remove_from_blacklist`: logs address
- `seize`: logs address + amount

## GENIUS Act Considerations
The GENIUS Act (Guiding and Establishing National Innovation for US Stablecoins)
requires issuers to maintain AML/KYC compliance. SSS-2 provides the on-chain
infrastructure for:
- Sanctions screening integration (blacklist)
- Transaction monitoring (event indexer)
- Asset recovery (seize via permanent delegate)

## Audit Trail Format
```json
{
  "action": "blacklist_add",
  "address": "7xKXtg...",
  "reason": "OFAC SDN match",
  "added_by": "9mNPqR...",
  "timestamp": 1709856000,
  "tx_signature": "2SeDuz..."
}
```
