# Tokenization Platform Comparison — NatureShares

> **Task**: NTS-004 | **Date**: 2026-05-18 | **Status**: Research complete
> **Goal**: Evaluate which platform (or self-build) fits NatureShares: conservation RE + Mexican SA + eco-tourism revenue

## TL;DR — Recommendation

**Best fit: RealT model as blueprint, self-issue tokens.**

RealT is the closest precedent (already tokenizing Panamanian resort properties with weekly distributions). However, listing *on* RealT means giving up control of the legal structure and token economics. NatureShares should study RealT's legal/technical architecture, then self-issue tokens using the same patterns (LLC/SA shares → ERC-20 tokens on Ethereum/Polygon) with a Mexican SA instead of a US LLC.

**Runner-up**: Landshare (BNB Chain) if prioritizing low fees over ecosystem maturity.

---

## Platform Comparison

| Criteria | RealT | Lofty | Landshare | Self-Issue |
|----------|-------|-------|-----------|------------|
| **Blockchain** | Ethereum + Gnosis Chain | Algorand | BNB Chain (BSC) | Your choice |
| **Property types** | Rentals, condos, resorts (US + Panama) | US residential only | US rental properties | Any |
| **International props** | **Yes** — Panama (3+ properties) | No (US only) | No (US only) | Yes (by design) |
| **Eco/resort precedent** | **Yes** — Vervana (Panama eco-resort condo) | No | No | N/A |
| **Token standard** | ERC-20 on Ethereum/Gnosis | Algorand ASAs | BEP-20 on BSC | Your choice (ERC-20/1400) |
| **Min investment** | ~$50 | $50 | ~$50 | You set |
| **Distribution freq** | Weekly | Daily | Monthly | You set |
| **Secondary market** | YAM (RealT marketplace) + DEXs | Daily auctions | PancakeSwap | DEX + your marketplace |
| **Investor access** | Global (non-US KYC) | US-focused, expanding | Global | Global |
| **DeFi integration** | AAVE RMM collateralization | Limited | PancakeSwap LP | Custom |
| **Platform fees** | ~10% of rent | ~8.5% management fee | Platform fee + tokenomics | Smart contract gas only |
| **Control over legal** | RealT structures LLC | Lofty holds title | Landshare manages | **Full control** |
| **Conservation focus** | None | None | None | **Custom** |

---

## Deep Dive: RealT (Strongest Precedent)

### Why RealT Matters for NatureShares
- **Vervana (Panama)**: 5-star eco-resort condo tokenized at $1.03M, projected 11.33% annual return with weekly distributions. This is literally the NatureShares model — resort property, international jurisdiction, tourism revenue.
- **PH Pinoalto (Boquete, Panama)**: Cloud mountain town property, ~7.6% YoY return. Same geography type as Xico (mountain cloud forest).
- **MOVA100 (Panama City)**: +23.5% YoY. Strong international market proof.

### RealT Legal Structure (Blueprint)
1. Property → LLC (or local entity) holds title
2. LLC issues membership interests → mapped to ERC-20 tokens
3. Tokens represent fractional ownership in the LLC
4. Rental income → smart contract → proportional distribution to token holders
5. Token holders can vote on property decisions (governance)

### What NatureShares Would Adapt
- Replace US LLC with **Mexican SA** (already planned)
- SA shares → ERC-20 tokens on **Polygon** (low fees, Ethereum security)
- Add **conservation easement** baked into SA bylaws → enforceable regardless of token holders
- Add **eco-tourism revenue** (Airbnb glamping) as income stream (RealT only does traditional rent)

---

## Deep Dive: Lofty

### Strengths
- Daily Airbnb income distributions (fastest payout)
- Simple $50/token model
- Algorand = near-zero gas fees
- Easy onboarding for non-crypto investors

### Why NOT for NatureShares
- **US properties only** — cannot tokenize a Mexican property on Lofty
- Lofty holds the property title, you don't
- No conservation/custom governance features
- Algorand ecosystem much smaller than Ethereum

---

## Deep Dive: Landshare

### Strengths
- BNB Chain = very low gas fees
- RWA token model with NFT yield boosters
- PancakeSwap integration for liquidity
- Staking rewards (LAND token)

### Why NOT for NatureShares
- **US properties only** — same limitation as Lofty
- Small community, less liquidity
- BSC has regulatory stigma vs Ethereum
- No international property precedent

---

## Recommended Architecture for NatureShares

```
Mexican SA (holds property title)
    │
    ├── Conservation easement (in SA bylaws)
    │     └── Mandatory forest preservation clause
    │
    ├── SA shares → mapped to ERC-20 tokens (Polygon)
    │     ├── Total supply: TBD (based on property valuation)
    │     ├── Transfer restrictions: whitelist (KYC) required
    │     └── Governance: token-weighted voting on major decisions
    │
    ├── Revenue distribution smart contract
    │     ├── Airbnb rental income → auto-split to token holders
    │     ├── Conservation credits (future) → reinvest or distribute
    │     └── Distribution frequency: monthly
    │
    └── Token sale (primary market)
          ├── Launch on custom website (natureshares.lat)
          ├── KYC/AML via integration (e.g., Sumsub, Veriff)
          └── Secondary trading: Uniswap (Polygon) or custom marketplace
```

---

## Next Steps (Dependencies)

1. **NTS-002**: Engage Mexican corporate lawyer — SA formation determines token structure
2. **NTS-003**: Engage crypto-securities lawyer — regulatory path (security vs utility token)
3. **Platform decision**: Self-issue on Polygon (recommended) vs list on RealT (faster, less control)
4. **Technical**: Hire or contract Solidity developer for token + distribution contracts
5. **Valuation**: Get property appraised to determine token supply and price per token

---

## Open Questions for Jai

- [ ] Would you prefer listing on an existing platform (faster launch, less control) or self-issuing (more work, full control)?
- [ ] Target investor profile: crypto-native investors or traditional real estate investors new to crypto?
- [ ] Minimum investment threshold preference ($50? $100? $500?)
- [ ] Is Polygon acceptable as blockchain, or do you have a preference?
