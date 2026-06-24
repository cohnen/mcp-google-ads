# AI Employee Inference Cost Model

## Assumptions

| Parameter | Value |
|-----------|-------|
| Model | zai/glm-5.1 (Coder subscription) |
| Subscription | $200/mo (Anthropic Max / Claude Code Pro equivalent) |
| AI Employees per Client | 3 |
| Avg Input Tokens/Message | 2,000 |
| Avg Output Tokens/Message | 1,000 |
| Total Tokens/Message | 3,000 |

## Daily Usage Tiers

### Per Agent

| Tier | Messages/Day | Input Tokens/Day | Output Tokens/Day | Total Tokens/Day |
|------|-------------|-----------------|------------------|-----------------|
| Light | 10 | 20K | 10K | 30K |
| Medium | 30 | 60K | 30K | 90K |
| Heavy | 60 | 120K | 60K | 180K |

### Per Client (3 Agents)

| Tier | Messages/Day | Total Tokens/Day | Total Tokens/Month (30d) |
|------|-------------|-----------------|--------------------------|
| Light | 30 | 90K | 2.7M |
| Medium | 90 | 270K | 8.1M |
| Heavy | 180 | 540K | 16.2M |

## Cost Calculation

### Coder Subscription Model ($200/mo flat)

The coder subscription covers inference costs within rate limits. No per-token billing.

| Item | Cost |
|------|------|
| Coder Subscription | $200/mo |
| Clients per Subscription | 3-5 (depending on usage tier) |
| Effective Cost per Client | $40-$67/mo |

### Breakdown by Tier (3 agents, single $200 subscription)

| Tier | Client Messages/Month | Subscription Slots Used | Effective Cost/Client |
|------|----------------------|------------------------|----------------------|
| Light (10/agent/day) | 900 | ~0.3 of subscription | ~$60/mo |
| Medium (30/agent/day) | 2,700 | ~0.6 of subscription | ~$120/mo |
| Heavy (60/agent/day) | 5,400 | ~1.0 of subscription | ~$200/mo |

### If Pay-Per-Token Fallback (API rates)

Assuming $3/M input, $15/M output (Sonnet-class pricing):

| Tier | Monthly Input Cost | Monthly Output Cost | Total Token Cost/Client |
|------|--------------------|--------------------|------------------------|
| Light | $8.10 | $4.05 | $12.15/mo |
| Medium | $24.30 | $12.15 | $36.45/mo |
| Heavy | $48.60 | $24.30 | $72.90/mo |

## Pricing Recommendations

### Setup Fee: $999

One-time per client. Covers:
- Agent configuration and prompt engineering (3 agents)
- Brand voice calibration
- Tool/skill installation and testing
- Client onboarding and training
- Estimated labor: 4-6 hours at $150-200/hr = $600-1200

### Monthly Retainer Options

| Plan | Target Tier | Retainer | Gross Margin | Margin % |
|------|------------|----------|-------------|----------|
| **Starter** | Light | $299/mo | $239/mo | 80% |
| **Growth** | Medium | $499/mo | $379/mo | 76% |
| **Scale** | Heavy | $799/mo | $599/mo | 75% |

### Pricing Logic

- Subscription cost amortized across multiple clients
- Light tier fits 4-5 clients per subscription slot
- Heavy tier fits ~1 client per subscription slot
- Retainer covers: inference, monitoring, updates, support
- Margin accounts for: overage, support time, iteration

### Annual Prepaid Discount

| Plan | Monthly | Annual (20% off) | Savings |
|------|---------|-----------------|---------|
| Starter | $299/mo | $239/mo ($2,868/yr) | $717 |
| Growth | $499/mo | $399/mo ($4,788/yr) | $1,197 |
| Scale | $799/mo | $639/mo ($7,668/yr) | $1,595 |

## Revenue Projections (Per 10 Clients)

| Mix | Setup Revenue | Monthly Recurring | Annual Recurring |
|-----|--------------|-------------------|-----------------|
| 10x Starter | $9,990 | $2,990 | $35,880 |
| 10x Growth | $9,990 | $4,990 | $59,880 |
| 10x Scale | $9,990 | $7,990 | $95,880 |
| Blended (4/4/2) | $9,990 | $4,590 | $55,080 |

## Inference Cost at Scale

| Clients | Subscriptions Needed | Monthly Infra Cost | Revenue (Blended) | Net Margin |
|---------|---------------------|--------------------|--------------------|------------|
| 10 | 3-4 | $600-800 | $4,590 | $3,790-3,990 |
| 25 | 7-10 | $1,400-2,000 | $11,475 | $9,475-10,075 |
| 50 | 14-20 | $2,800-4,000 | $22,950 | $18,950-20,150 |

## Key Assumptions & Risks

1. **Subscription stability** — pricing/tiers could change
2. **Rate limits** — heavy clients may hit throttling, requiring additional subscriptions
3. **Token estimates** — actual usage varies by agent complexity and conversation length
4. **Support burden** — not costed here; factor ~1hr/client/mo at $100/hr for margin erosion
5. **Context window** — long conversations increase token usage beyond estimates

## Next Steps

- [ ] Validate token estimates with real agent runs (7-day sample)
- [ ] Confirm subscription rate limits for concurrent agent usage
- [ ] Test heavy-tier load on single subscription
- [ ] Build usage monitoring dashboard for actual vs estimated tracking
