---
name: hook-generator
description: Generate high-converting hooks for any platform using proven formulas, brand voice data, and subreddit pain phrases. Reads hook performance analysis, 6-formula system, and platform-specific frameworks. Every hook must be grounded in data — never invent from reasoning. Chain with subreddit-pain-extraction for pain-phrase-driven hooks.
version: 1.1.0
---

# Hook Generator

Generates hooks using proven formulas backed by brand performance data.

## MANDATORY: Read These Before Generating

Every invocation MUST read these files first:

1. **Performance data**: `references/hook-performance-analysis.json` — what actually works for @AIwithJai
2. **6-formula system**: `references/hook-generation-system.md` — the extraction + formula process
3. **Hook types library**: `references/hooks-library.md` — formulas with examples
4. **Platform frameworks**: `references/platform-hook-frameworks.md` — platform-specific optimization

## The Process (NO SHORTCUTS)

### Step 1: Extract Content Elements

From the topic/research, extract:

- **Data Elements**: Numbers, statistics, timeframes, comparisons, percentages
- **Story Elements**: Case studies, authorities, mechanisms, specific people/products
- **Psychology Elements**: Objections, contrarian angles, negatives (what to avoid)

Write these down BEFORE writing any hooks.

### Step 2: Apply ALL 6 Core Formulas

Generate at least one hook per formula:

1. **Outcome Hook**: [Action] + [Specific Quantified Result]
2. **Time Frame Hook**: [Outcome] + [Specific Timeframe]
3. **Objection Busting Hook**: [Outcome] + "even if" + [Common Objection]
4. **Mechanism Hook**: [Outcome] + "with/using" + [Specific System/Process]
5. **Contrarian Hook**: [Opposite of Common Advice] + [Why It Works]
6. **Negative Hook**: [What to Avoid] + "if you want" + [Desired Outcome]

### Step 3: Cross-Reference Performance Data

Check `hook-performance-analysis.json` for:
- Top performing patterns (Direct Value 95%, Benefit-Driven 90%, Intrigue 90%, Contrarian 85%)
- Specific examples that worked for this brand
- Templates with proven effectiveness scores

Match each generated hook to a proven pattern. If a hook doesn't map to a proven pattern, rewrite it.

### Step 4: Authority Enhancement

Add credibility boosters to top hooks:
- Institution names (studies, publications)
- Expert credentials
- Statistical proof
- Specific numbers

### Step 5: Platform Optimization

Apply platform-specific rules from `platform-hook-frameworks.md`:

**X/Twitter**: First 50 chars = hook zone. Contrarian + numbers. 150-180 chars ideal.
**LinkedIn**: Authority + data + professional relevance. Longer form OK.
**Newsletter**: Curiosity + authority + specific benefit. Front-load first 30 chars.

### Step 6: Quality Gate

Before delivering, every hook must pass:
- [ ] Specific numbers/timeframes included?
- [ ] Maps to a proven pattern from performance data?
- [ ] Curiosity gap created?
- [ ] Platform-optimized length?
- [ ] No colon in title (non-negotiable — #1 AI slop signal)
- [ ] Not generic — would YOU stop scrolling for this?

## Output Format

```markdown
## Hook Options for [Topic]

### Tier 1 (Viral Potential)
1. **[Hook text]** — Formula: [type], Pattern: [proven pattern from data], Score: [estimated]
2. ...

### Tier 2 (Strong Engagement)
3. ...

### Platform Assignments
- X/Twitter: Hook #[N] — [why]
- LinkedIn: Hook #[N] — [why]
- Newsletter: Hook #[N] — [why]
```

## Chaining with Subreddit Pain Extraction

When pain phrases from `subreddit-pain-extraction` are available:

1. **Load pain phrases** from the brand's `brand-assets/subreddit-intelligence.md` (or passed directly)
2. **Use pain phrases verbatim** as hook raw material — "the language IS the targeting"
3. **B2B formula override**: Replace the 6 core formulas with dollar-amount + revenue-event hooks
4. **Scoring adjustment**: +2 for dollar amounts / occupancy rates / ROI timelines, -2 for vague "resort owners" language
5. **Output 40 hooks** (4 pain points × 10), score on Specificity + Emotional Charge (both ≥7 to survive)

The subreddit pain phrases override Step 1 (content element extraction) — you already have the raw material.

## Anti-Patterns (NEVER DO)

- **Colons in hooks** — "The $500 Espresso: Why Your Agent Went Bankrupt" = AI slop
- **"N Steps to X"** — lazy, everyone does it
- **Generic advice hooks** — "AI is changing everything" = scroll past
- **Same hook pattern in batch** — vary formulas across posts
- **Inventing hooks from reasoning** — always ground in formulas + performance data

## References

All reference files are in `references/`:
- `hook-performance-analysis.json` — Brand-specific performance data
- `hook-generation-system.md` — Full 6-step process with examples
- `hooks-library.md` — Core hook types and formulas
- `platform-hook-frameworks.md` — Platform-specific optimization rules
