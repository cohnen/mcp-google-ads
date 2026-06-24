# AIwithJai Hook Intelligence Operating Plan

Created: 2026-05-17
Source: Leveraging AI #292 analysis + Jairo correction that hook systems already exist

## Decision

Do not build a new hook system from scratch.

The right move is to compose the existing systems:

1. Hermes `hook-writing` skill for scoring, awareness matching, and the 25-hook method.
2. Newsletter `.claude/skills/hook-generator` for executable examples-first generation and platform hook databases.
3. AIwithJai hook performance JSON for brand-specific patterns.
4. Knox/Reddit pain-point intelligence for market language and pain-led angles.

## Durable skill created

Created Hermes skill:

`aiwithjai-hook-intelligence`

Path:

`/Users/clawdbot/.hermes/skills/social-media/aiwithjai-hook-intelligence/SKILL.md`

Use it whenever creating or reviewing @AIwithJai hooks, X posts, LinkedIn posts, landing page headlines, newsletter subjects, and article titles.

## Source files

| System | Path |
|---|---|
| General hook framework | Hermes skill `hook-writing` |
| Executable hook generator | `/Users/Shared/clawd/newsletter/.claude/skills/hook-generator/` |
| AIwithJai hook performance | `/Users/Shared/clawd/newsletter/brands/ai.withjai/content/00-assets/brand-voice/hook-performance-analysis.json` |
| Knox/Reddit pain-point report | `/Users/clawdbot/clawd/businesses/aiwithjai/zero-key-v2/step4-reddit-pain-points.md` |

## Hook input stack

Every hook run should gather:

1. Source content or offer.
2. Target reader.
3. Pain phrases from Reddit/Knox or similar research.
4. Proof points.
5. CTA or commercial path.
6. Platform constraints.

## Pain phrases currently strongest for AIwithJai

From the Reddit pain-point report:

- Context bloat makes agents slow and forgetful.
- People dump everything into config files and get diminishing returns.
- Simple workflows still take 10 to 15 hours.
- n8n feels like learning JSON when people came to automation to avoid code.
- There are too many skills/templates and no way to know which ones work.
- People do not know how to build skills or prove they improved output.
- Templates still require API setup, auth, mapping, and testing.
- Runaway workflows and API overages feel expensive and scary.
- Wrong data mapping can corrupt systems.
- Security gaps and plaintext keys make people nervous.

## AIwithJai hook patterns to favor

From brand performance data:

1. Direct value/resource sharing.
2. Benefit-driven problem/solution.
3. Intrigue/secret unveiled.
4. Contrarian/provocative statement.
5. First-person workflow story.
6. Warning/data revelation.

## Hook workflow

1. Build a pain map.
2. Generate 25 hooks across varied angles.
3. Score for pain specificity, offer alignment, voice, curiosity, proof deliverability, and platform fit.
4. Pick top 5.
5. Pick one winner and one backup.
6. Write what the body must deliver so the hook is not clickbait.
7. Decide if the CTA belongs in a reply link or if the post should stay value-only.

## Quality gates

- No em dashes.
- No generic AI Twitter voice.
- Avoid “most people/entrepreneurs” unless rewritten into a more specific reader group.
- Avoid “This is not X. It is Y.”
- Use AI Employee offer language when commercial.
- Do not say audit, agent, tokens, credits, or time saved in offer-facing hooks unless explicitly required.
- Plug links go in reply tweet, never first tweet.

## Next useful implementation

Run this workflow on existing AIJ-108 draft posts and the AI Employee offer pages. The output should be a ranked hook bank with one recommended winner per post and landing page headline alternatives.
