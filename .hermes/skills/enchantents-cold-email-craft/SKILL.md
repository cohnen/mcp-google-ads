---
name: enchantents-cold-email-craft
description: Per-lead cold email workflow for Enchantents B2B outreach. Prevents context rot by isolating each lead into its own folder. Ingests intelligence, writes drafts, verifies claims via Zoho CLI, and produces Jairo-ready emails.
created: 2026-05-11
updated: 2026-05-11
tags: [enchantents, b2b, cold-email, outreach, lead-workflow, zoho]
---

# Enchantents Cold Email Craft — Per-Lead Workflow

> One lead per run. One folder per lead. No context rot.

## Why This Exists

Writing emails for ALL leads in one session:
- Burns context window → hallucinations and errors
- Makes agents mix up which claims belong to which lead
- Produces copy like "14 invoices for a project in Valladolid" (invoices are NOT for projects)

One lead per run fixes this. Each run is isolated, focused, and produces a single folder.

## Per-Lead Folder Structure

```
enchantents/outreach/leads/{lead-name}/
├── README.md                    ← (auto) Who, what angle, status
├── INTELLIGENCE.md              ← (Phase 1) All verified facts for this lead
├── SOURCES.md                   ← (Phase 1) Where each fact came from
├── DRAFT-v{version}.md          ← (Phase 2) Draft email (subject + body)
├── CLAIMS-TO-VERIFY.md          ← (Phase 2) Every claim in the draft, with source
├── CORRECTIONS.md               ← (Phase 3/optional) Jairo's feedback
├── AUDIT.md                     ← (Phase 3) Agent self-audit after drafting
├── FINAL.md                     ← (approved) Ready-for-Skye send
└── verified/
    ├── zoho-customer.json       ← (Phase 1) Zoho CLI query result
    ├── zoho-invoices.json       ← (Phase 1) Invoice list for this customer
    └── social-proof.md          ← (Phase 1) Extracted verified claims
```

## Phase 1: INGEST (1 agent run, no LLM reasoning needed for research)

### Step 1: Read all source files

Files MANDATED to read before writing a single word:

| File | Purpose | Path |
|------|---------|------|
| `evergreen.md` | Social proof rules, product specs, verified clients | `enchantents/evergreen.md` |
| `products.md` | Model specs, materials, pricing | `brand-assets/products.md` |
| `voice-guide.md` | Tone, banned phrases, structure | `brand-assets/voice-guide.md` |
| `outreach-rules.md` | Subject, social proof, sending rules | `outreach/outreach-rules.md` |
| `icp-profiles.md` | ICP pain points & language | `brand-assets/icp-profiles.md` |
| `hot-prospect-angles.md` | Deep research for tier 1 prospects | `outreach/templates/hot-prospect-angles.md` |
| `qualified-leads.json` | Enriched lead data | `prospecting/sources/exports/qualified-leads.json` |

### Step 2: Zoho CLI verification

```bash
# Verify claims for this specific lead
node /Users/Shared/nomadixgear/bookkeeping/zoho-books-cli.js customers
node /Users/Shared/nomadixgear/bookkeeping/zoho-books-cli.js invoices --customer "{lead_name}"
```

Write Zoho results to `verified/zoho-customer.json` and `verified/zoho-invoices.json`.

### Step 3: Write INTELLIGENCE.md

```markdown
# INELLIGENCE: Aaron Chan

## Verified Facts (from Zoho CLI)
- **Customer exists**: Loka Properties [zoho_id]
- **Total invoices** (all time): 14
- **Last invoice date**: 2025-04-01
- **YTD revenue**: $0 (no 2026 activity yet)
- **Client since**: 2022

## Product Specs (from products.md)
- Octagome: ... (line refs)
- Hexagome: ... (line refs)

## Social Proof for This Lead
- Habitas (Bacalar): 6 QTY on invoice INV-2026-0001, model Octagome
- LJS Chichikan (Valladolid): 14 invoices, multiple models
- Destino Mio (Tulum): 1 QTY, model Tatun, date 2026-01-15

## Claims I CAN make (verified)
- "We work with Habitas in Bacalar" → invoice INV-2026-0001, 6 units
- "LJS Chichikan has 14 invoices with us" → line 1-14 of zoho-invoices.json
- "Destino Mio ordered a Tatun in Tulum" → invoice INV-2026-0042

## Claims I CANNOT make (unverified / fuzzy)
- "Results are consistent" → no performance data in any system
- "14 units for a client in Valladolid" → 14 INVOICES, not 14 units
- "Most Hipcamp hosts see 40-60% bump" → single-client data, not industry-wide

## Angle for This Lead
(from hot-prospect-angles.md, confirmed with Jairo)
- Luxury + sustainability
- Octagome as villa companion
- Zoho proof: Habitas (luxury client) × Octagome × 6 units
```

## Phase 2: DRAFT (1 agent run, target: single email)

### Rules (from voice-guide.md + outreach-rules.md)
- Subject < 40 chars, pain-point specific, get approved FIRST
- 3 paragraphs max
- Mexican Spanish (tú, no vos), no em dashes (—)
- WhatsApp-like tone. NOT marketing copy.
- NO bullet points (🚩 AI tell)
- NO bold headers like "Why This Makes Sense:"
- NO "I wanted to share", "Would you be open to"
- NO "most", "consistent", "results" without specific data
- Materials: exact wording from products.md
- Social proof: ONLY from INTELLIGENCE.md (Zoho-verified)
- Sign as: Skye (no last name, no title)

### Self-Audit (after writing draft)

Use this checklist (write to `AUDIT.md`):

```
## Claim Audit

| # | Claim in Draft | Source in INTELLIGENCE.md | Status |
|---|---------------|--------------------------|--------|
| 1 | "..." | Line 12: "Habitas Bacalar, 6 units, INV-2026-0001" | ✅ Verified |
| 2 | "..." | Line 8: "14 invoices" (not specifying units) | ⚠️ Softened |
| 3 | "..." | Not in INTELLIGENCE.md | 🚩 FLAGGED — remove or verify |

## Tone Audit
- [ ] No em dashes (—) found
- [ ] No bullet points (body only)
- [ ] No banned phrases ("I wanted to share", "Would you be open to")
- [ ] WhatsApp-like tone reads naturally
- [ ] Subject < 40 chars

## Structure Audit
- [ ] Paragraph 1: Pain point (data point, specific)
- [ ] Paragraph 2: Product (materials, model names)
- [ ] Paragraph 3: Soft CTA (question, NOT ask for meeting)
```

## Phase 3: REVIEW (human gate, never skip)

Jairo reviews `DRAFT-v1.md`.

If approved → write to `FINAL.md`, hand to Skye for send.

If corrections → write to `CORRECTIONS.md`, loop to Phase 2.

## Execution Command

```bash
# Run full pipeline for one lead (from project root)
node scripts/email-pipeline.mjs --lead "aaron-chan" --phase all

# Or run per-phase for debugging
node scripts/email-pipeline.mjs --lead "aaron-chan" --phase ingest
node scripts/email-pipeline.mjs --lead "aaron-chan" --phase draft
node scripts/email-pipeline.mjs --lead "aaron-chan" --phase verify  # self-audit
node scripts/email-pipeline.mjs --lead "aaron-chan" --phase review  # human gate
```

## Anti-Patterns (How to NOT use this skill)

❌ **Don't**: Put 4 leads in one run → context rot → mixed-up claims
❌ **Don't**: Skip INTELLIGENCE.md and write from memory → hallucinations
❌ **Don't**: Skip Zoho CLI and trust evergreen.md at face value → stale data
❌ **Don't**: Let the agent write the final .md without a human gate → bad emails sent
❌ **Don't**: Use "invoices" and "units" interchangeably → Jairo gets angry

## File Reference Convention

When referencing a fact, always cite the exact file path:
- Not: "products.md says..."
- Yes: "`brand-assets/products.md` lines 142-148: ..."

This makes audit trivial — anyone can verify in 30 seconds.

## This Skill Lives At

`/Users/clawdbot/clawd/.hermes/skills/enchantents-cold-email-craft/SKILL.md`

Update this skill after every correction cycle. If a claim is rejected in CORRECTIONS.md, add the rejection rule to the skill so future runs don't repeat it.
