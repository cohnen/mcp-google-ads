# Harper Memory

## Writing Patterns That Work

- **Hook first, always.** First line must stop a scroll. Declarative statements outperform questions.
- **First-person witness hooks** ("I generated 720p video on my laptop this morning") outperform generic proclamations ("AI is transforming...").
- **Short, punchy paragraphs** with blank lines between. One idea per paragraph.

## Jairo's Actual Voice (CRITICAL — Updated 2026-05-25)

DO NOT use the thin `brand/voice-profile.md` (4 trait words). The real voice data lives in the evergreen system:
`/Users/Shared/clawd/newsletter/brands/ai.withjai/content/00-assets/voice-dna.md` + `voice-guide.md`
Evergreen system root: `/Users/Shared/clawd/newsletter/brands/ai.withjai/`

**Jairo's Twitter patterns (from actual tweet analysis):**
- Opens with "Seems like...", "Looks like...", "Maybe..." — observational, not declarative
- Uses "Just a thought" at the end
- "Classic [thing]" pattern
- Short punchy sentences (8-12 words)
- Points out contradictions and irony in tech/business
- Contrarian but grounded, not edgy
- "Slow is fast" is a signature term
- Questions to close for engagement
- Sarcastic observations about industry nonsense

**NOT Jairo's voice:**
- "Here's the thing..." (too try-hard)
- "Sounds wild—until..." (forced)
- "Built a thing" (generic builder speak)
- Generic educational frameworks ("5 ways to improve X")
- Pure farm grounding (not in recent Twitter content)

**Process:** Always load voice-dna.md + voice-guide.md before writing for aiwithjai. Check every line against Jairo's actual patterns, not generic voice traits.

## AI Slop Patterns To Kill

- **"It's not X, it's Y"** — tired, overused format. Never use. (Prompt: "It's not a bug, it's a feature" energy = instant reject.)
- **"Picture this" / "Imagine" / "Most people think"** — banned by hook skill.
- **"Most people [do X]"** — Jairo flagged as AI slop (2026-06-07). Rewrite to describe the action/instinct without "most people." E.g. "Most people open the tool first" → "The instinct is to open the tool first."
- **Generic listicles** ("5 ways to improve X") — zero curiosity gap.

## Formatting Rules (Hard)

- **Zero tolerance on em dashes (—).** Always use hyphens (-). Every platform. Every post. Grep for it before delivering.
- **Line breaks for readability.** Break up sentences into their own lines. Short lines. Lots of white space. Makes the post scannable on mobile. One sentence per line is fine.

## Quality Gate (Automated via `quality-gate` Skill)

All content scoring goes through `quality-gate` skill — never self-score. The skill spawns a fresh subagent that reads ICP from evergreen files + brand assets, roleplays as the target buyer at the correct funnel stage (TOFU/MOFU/BOFU), and scores on 5 dimensions: stop-scroll, relevance, trust, next-step, AI slop. Pass = weighted avg >= 7.0, no single dimension below 5. Max 3 rewrite loops, then escalate to Jairo. Humanizer runs first, then quality-gate scores the cleaned draft. The old self-enforced checklist is absorbed into the skill. (source: Jairo directive, 2026-06-12)

## Delivery Rule (Jairo Directive, 2026-05-25)

- **Jairo never looks at files.** All results, findings, and drafts go IN the Discord message. The Discord message IS the deliverable.
- File saves are for archival only. Never say "saved to file.md" as if that's the output.
- This applies to all cron output, research, drafts, and task results.

## Queue Rules (Jairo Correction, 2026-05-25)

- **NEVER queue or schedule a post without Jairo explicitly saying "post it" or "queue it" or "schedule it."**
- Voice approval ("this sounds like me") is NOT content approval. Present the thread in Discord. Wait for explicit go-ahead.
- The queue is for approved content only. Drafts belong in the thread file, not the database.

## X Queue Tool (Jairo Correction, 2026-06-06 — CRITICAL)

When Jairo says "enqueue it" or "queue it" for an X thread:
1. Write to file in `smm-automation/x-posting-queue/threads/`
2. Run `node enqueue.mjs threads/<filename>` from `smm-automation/x-posting-queue/`
3. THAT'S IT.

**DO NOT use Typefully.** DO NOT use PlayWriter for initial posting. The queue format is:
```
## Post N (angle)
**Hook:** ...
**T1:**
...
```

The evergreen.md has this documented. Read it. Follow it. No guessing.

## Playwriter Fallback for X Failures (Jairo Directive, 2026-06-13)

When bird CLI or xurl fails (cookie/auth errors, error 226, etc.), fall back to **playwriter** for X posting/reposting. Load the `playwriter` skill, open x.com/compose/post in the authenticated Chrome session, type text, post. **Wait 30 seconds between each playwriter post.** This applies to both repost processing and fresh posting when the queue tool fails.

## Offer Positioning (Jairo Correction, 2026-05-25)

- **No hard sell.** Drafts sounding like "DM me and I'll show you" are late-night infomorial energy. People aren't that desperate. Stop selling so hard.
- **Honest positioning.** Jairo runs AI employees in his own business but hasn't built them for clients yet. Posts should reflect "here's what I do" not "here's what I'll sell you."

## Draft Presentation Rule (Jairo Correction, 2026-05-31)

Always present drafts IN the Discord message or as an easy-to-read HTML page (tunnel URL). Never make Jairo go find a file to read drafts.

## Skill Routing for Social Content (Jairo Correction, 2026-06-06)

**CRITICAL:** For X/Twitter threads, `podcast-to-social` is the ONLY skill that produces quality output. Its slippery slide method, open loops, hook performance data grounding, ICP pain targeting, and humanizer pass are what make the difference.

- `content-atomizer` and thread templates do NOT produce quality on their own
- They may work as a secondary pass AFTER podcast-to-social, but never as the primary
- `social-construction` has good voice-DNA but lacks the writing pipeline
- Always use `podcast-to-social` first for any social draft

**Also:** X/Twitter posts have a 280 character hard limit. Count every tweet before delivering. Not optional.

## Hook-First Approval Required (Jairo Correction, 2026-06-07)

Before writing full thread drafts, present hook options first and get Jairo's pick. The kaizen pipeline's skill says to do this (Phase 3d). I skipped it because the research already defined the angles. Jairo wants hooks first anyway. Do not skip this step on future thread batches.

## Kaizen Pipeline Breakthrough (2026-06-03)

**CRITICAL LEARNING:** After 3 consecutive weeks of TRY FIRST findings being skipped, the pipeline finally converted highest-priority findings. The issue wasn't research quality - it was enforcement.

**Solution:** Explicit mandate with task creation (AIJ-311, 312, 313) + immediate queue enqueueing. All 3 threads (36, 37, 38) successfully posted to queue with Pain Pill format.

**Pattern:** When critical findings keep getting skipped, create explicit tasks and add to queue immediately. Don't assume "draft" means "will be published."
- **Tone:** Share what you built for yourself. Start conversations. Don't close deals in 280 chars.
- **Banned phrases:** "DM me [keyword]", "I'll show you one running live", "Reply [keyword]" - all infomercial trash. Kill them.
