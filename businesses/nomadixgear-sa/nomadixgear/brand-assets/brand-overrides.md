# NomadixGear Brand Overrides

> **Purpose:** Banned terms, material rules, naming conventions, and positioning constraints for content generation.
> **Last updated:** 2026-05-12
> **Source:** `landscape.md` claims blacklist, `competitive-reference.md`, `voice-guide.md`, `evergreen.md` hard rules
> **Fallback for:** `brand-overrides.md` (referenced by seo-content and article-generator skills)

---

## Product Naming Rules

| Rule | Detail |
|------|--------|
| Use "Gome" | Always "Gome Explorer," "Gome Clan," "Gome Legion," "Gome Tribal." Never "dome." |
| Use "Gome line" or "Gome family" | When referring to the collection. Not "Gome series" or "Gome range." |
| Use "glamping tent" in SEO copy | H1/H2/meta titles targeting consumers. Not "portable shelter" (too technical for consumer ICP). |
| Use "portable shelter" in B2B copy | For Enchantents crossover or professional ICP segments only. |
| Use model names with specs | "Gome Clan (3.4m, 10.7m²)" not "the mid-size model" or "our most popular tent." |
| Material tier always specified | "Gome Clan Semi-Permanent" or "Gome Clan Permanent." Never ambiguous. |

## Claims Blacklist (Hard Gate)

These claims **MUST NOT** appear in any NomadixGear content. Source: `landscape.md` (2026-05-10).

| # | Claim | Reason |
|---|-------|--------|
| 1 | "World's Most Advanced Portable Shelter" | Acacia Outdoor Space Acacia has inflatable floor, thermal canopy, AC port. Unsubstantiated. |
| 2 | "First to offer X feature" | AC ports, stove jacks, inflatable floors, modular designs are now standard at $400-$2,000. |
| 3 | "Polyester is more durable than cotton canvas" | Market shifted to TC (poly-cotton blend). PU-coated polyester is not objectively "more durable." |
| 4 | "No competitors offer modular/replaceable parts" | Altara Arcadia 4P offers 6 modular modes. Bell Tent Boutique offers bespoke customization. |

## Verified Safe Claims

| Claim | Verification |
|-------|-------------|
| "10 years of research behind Gome design" | From nomadixgear.com, no competitor matches this timeframe |
| "Replaceable 3-part velcro design (roof/wall/floor)" | No major brand offers part-level replacement |
| "Open fire inside Gome Tribal (chimney feature)" | Unique for circular family tents (only KingCamp KHAN has comparable stove jack) |
| "Tenara NASA-grade thread in Permanent tier" | Gore Tenara expanded PTFE, most competitors don't specify thread quality |
| "Made in Mexico by Nomadixgear SA de CV" | Most competitors are Chinese or Dutch manufacturers |
| "Marine-grade solution-dyed acrylic (Sauleda)" | Specified fabric supplier, most competitors use generic materials |
| "5-year warranty on Permanent tier" | Confirmed across multiple sources |

## Banned Words and Phrases

From `voice-guide.md` "Words to Avoid":

**Never use:**
- Budget / cheap / affordable (undermines premium positioning)
- Extreme / hardcore (alienates non-hardcore audience)
- Military / tactical (different market positioning)
- Perfect / flawless / indestructible / never fails (overpromising)
- Revolutionary (overused, loses meaning)
- Unleash (influencer cliché)
- Dome (always "Gome" or "glamping tent")
- Geodesic dome (wrong product category)

**Avoid in SEO copy:**
- "Portable shelter" when targeting consumer ICP (use "glamping tent" instead)
- Empty buzzword stacks without substance
- Generic "eco-friendly" without specific certifications or data

## Material Rules

| Topic | Rule | Source |
|-------|------|--------|
| Semi-Permanent tier | PU-coated polyester, UV/anti-mold treated, ~30 months sun exposure, 6-month warranty | `technical-specifications.md` |
| Permanent tier | Solution-dyed acrylic (Sauleda Marine), Tenara thread, fire retardant, mold proof, 5-year warranty | `technical-specifications.md` |
| Polyester vs canvas claims | Do NOT claim polyester is more durable than canvas. Market moved to TC blends. | `landscape.md` blacklist |
| Waterproof ratings | NomadixGear does not publish exact mm water column. Use "waterproof" or "weather-resistant" only. | `technical-specifications.md` "Not Publicly Verified" |
| Wind resistance | Not specified. Use "weather-tested" only, never specific km/h ratings. | `technical-specifications.md` "Not Publicly Verified" |
| Setup time | Not specified exactly. Use "minutes" or "under 10 minutes" for Explorer. Never specific minute claims for larger models without testing data. | `technical-specifications.md` "Not Publicly Verified" |
| Pack dimensions | Not published for Gome line. Do not estimate. | `technical-specifications.md` "Not Publicly Verified" |

## Positioning Constraints

| Constraint | Detail |
|------------|--------|
| Premium positioning only | Never compete on price. Never apologize for premium pricing. |
| Do not claim "best" without evidence | Product copy can say "premium" but not "best tent" without third-party review citations. SEO articles can say "best" in listicle context when honestly compared. |
| Minimum 3 competitors in comparison content | Any "best of" or comparison article must include 3+ real competitors with honest pros/cons. |
| Reference claims blacklist before any comparative claim | Always check `competitive-reference.md` before writing claims about competitors. |

## Content Tone Rules

| Context | Tone | Example |
|---------|------|---------|
| Blog/SEO articles | Adventure-aspirational, direct, specific | "After two years sleeping in everything from rooftop boxes to canvas bell tents across Baja..." |
| Product pages | Technical, confident, engineered | "Solution-dyed acrylic fabric with Tenara thread. 5-year warranty." |
| Social media | Inspiring, visual-first, community-building | "Where will you wake up tomorrow?" |
| Comparison content | Honest, specific, no strawman arguments | "The WHITEDUCK Regatta is the gold standard for stationary glamping. Too heavy for daily van life." |

## Enrichment File Selection

When the article-generator or seo-content skill loads enrichment files, use this mapping:

| If topic matches | Load this file | Extract only |
|------------------|----------------|--------------|
| pricing, cost, budget, investment | `official-pricing.md` | Relevant Gome model prices + budget recs |
| vs, compare, alternative, competitor, best | `competitive-reference.md` | Relevant competitor + advantages |
| specs, dimensions, materials, size, capacity | `technical-specifications.md` | Relevant model specs |
| materials, fabric, PVC, durability, warranty | `technical-specifications.md` Material Tiers section | Fabric comparison + warranty details |

NEVER load entire enrichment files. Extract only the relevant 2-3KB section.
