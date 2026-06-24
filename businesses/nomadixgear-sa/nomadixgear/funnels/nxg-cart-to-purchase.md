# Funnel: Cart to Purchase (with Abandoned Cart Recovery)

| Field | Value |
|-------|-------|
| **funnel_id** | E |
| **status** | building |
| **traffic_source** | Direct + email nurture |
| **primary_icp** | Shoppers who added to cart but didn't buy |
| **buyer_stage** | decision |
| **entry_point** | Product added to cart |
| **exit_point** | Purchase complete |
| **current_conversion_rate** | not measured |

## Steps

1. **Add to Cart** — Customer adds product(s) to Shopify cart → Next: Checkout Initiated
2. **Checkout Initiated** — Customer begins checkout flow → Next: Purchase or Abandonment
3. **Abandoned Cart Email 1 (1hr)** — If checkout not completed, send reminder email with product image and "Still thinking?" tone → Next: Email 2
4. **Abandoned Cart Email 2 (24hr)** — Social proof email: "Popular with campers like you" + reviews/testimonials for cart items → Next: Email 3
5. **Abandoned Cart Email 3 (72hr)** — Urgency/limited stock or free shipping offer: "Last chance — free shipping ends soon" → Next: Purchase or Loss
6. **Purchase Complete** — Customer completes transaction → Next: Post-Purchase
7. **Post-Purchase Thank You + Cross-Sell** — Order confirmation email with related product recommendations and referral prompt → Next: Funnel D nurture or retention loop

## Metrics to Track

| Metric | Target | Current |
|--------|--------|---------|
| Cart abandonment rate | <70% | not measured |
| Abandoned cart email open rate | 40% | not measured |
| Abandoned cart email click rate | 15% | not measured |
| Cart recovery rate | 10% | not measured |
| Post-purchase cross-sell click rate | 8% | not measured |
| Average order value | $65 | not measured |

## Test Plan

| What to Test | Hypothesis | Priority |
|--------------|-----------|----------|
| Email 1 timing: 1hr vs 4hr | 1hr captures impulse buyers while intent is hot | HIGH |
| Email 2 content: social proof vs discount | Social proof (reviews) outperforms discount for brand trust | HIGH |
| Email 3 offer: urgency ("low stock") vs free shipping | Free shipping drives higher recovery than stock urgency at this price range | HIGH |
| Email subject line: product name vs question | Product name in subject line increases open rate | MED |
| Email 2 timing: 24hr vs 12hr | 24hr is optimal — not too pushy, still top of mind | MED |
| Post-purchase cross-sell: complementary vs bestseller | Complementary products ("frequently bought together") outperform generic bestsellers | LOW |

## Results Log

| Date | Change | Result | Notes |
|------|--------|--------|-------|
| | | | |

## Content Assets

| Asset | Type | Buyer Stage | CTA | ICP Segment |
|-------|------|-------------|-----|-------------|
| Abandoned cart email 1 | Email | decision | Complete Your Order | Cart abandoners (1hr) |
| Abandoned cart email 2 | Email | decision | See What Others Say | Cart abandoners (24hr) |
| Abandoned cart email 3 | Email | decision | Last Chance — Free Shipping | Cart abandoners (72hr) |
| Post-purchase thank you | Email | retention | Check Out These Too | Recent buyers |
| Cross-sell product card | Email snippet | retention | Add to Cart | Recent buyers |
