# Recursive Skill Building — The Pattern That Makes AI Agents Reliable

The first time you ask your AI agent to do something complex — deploy a service, write a migration, generate a report — it usually fails. Not catastrophically, but in small, annoying ways. Wrong format. Missing edge case. Skips a step.

Most people respond in one of two ways:

1. **Give up:** "AI agents aren't reliable enough for real work."
2. **Patch live:** add more instructions to the prompt, hope it works next time.

Both are wrong. The right approach is **recursive skill building**: run the task, identify the failure, fix the skill, re-run, repeat. After 3-5 iterations, the skill hits near-100% reliability on that task class.

## What Are Skills?

A "skill" is a reusable instruction file that teaches your AI agent how to perform a specific task. In opencode and kimaki (the tool we use), a skill is a `SKILL.md` file with YAML frontmatter:

```markdown
---
name: deploy-to-staging
description: Deploy the current branch to the staging environment. Handles build, test, and push.
---

# Deploy to Staging

1. Run the test suite: `pnpm test --run`
2. Build the project: `pnpm build`
3. If tests pass and build succeeds, push to staging:
   ```bash
   git push origin HEAD:staging --force-with-lease
   ```
4. Wait for CI to confirm deployment
5. Post the staging URL to the thread
```

The agent reads this file when it needs to deploy, follows the steps, and handles the task autonomously.

The problem? First drafts of skills are almost always incomplete. The agent hits an edge case the skill didn't cover. The fix isn't to write a longer prompt — it's to iterate.

## The Recursive Pattern

```
┌─────────────────────────────────────────────────┐
│                                                   │
│   1. Run the task using the skill                 │
│                                                   │
│   2. Observe: Where did it fail?                  │
│                                                   │
│   3. Update the SKILL.md with the fix             │
│                                                   │
│   4. Re-run the same task                         │
│                                                   │
│   5. Repeat until the skill is reliable            │
│                                                   │
└─────────────────────────────────────────────────┘
```

Each iteration catches the failures from the previous run and hardens the skill. After 3-5 rounds, the skill handles the task class reliably — including edge cases that would have tripped up a generic prompt.

## A Real Example

Let's walk through building a skill for generating blog posts. This is a task we actually do, so the example is real.

### Iteration 1: The Naive Skill

```markdown
---
name: blog-post
description: Write a blog post for AIwithJai about an AI topic.
---

# Blog Post Generator

Write a blog post about the given topic. Include:
- What the concept is
- Why it matters
- How to implement it
- Code examples

Target length: 800-1200 words. Save to drafts/.
```

**Result:** The agent writes generic, blog-shaped content. Filler phrases like "In today's rapidly evolving AI landscape..." No voice. Reads like every other AI-generated blog.

**Failure mode:** No style guidance. The agent defaults to generic blog tone.

### Iteration 2: Add Voice Constraints

```markdown
---
name: blog-post
description: Write a blog post for AIwithJai about an AI topic.
---

# Blog Post Generator

Write a blog post about the given topic.

## Voice
- Direct, no filler
- Technical but accessible
- No "great question!" energy
- Write like you're explaining to a senior engineer who's busy

## Structure
- Start with the problem, not the introduction
- Include code examples where relevant
- End with actionable next steps

## Anti-patterns (DO NOT)
- No "In today's rapidly evolving..."
- No "Let's dive in"
- No filler paragraphs that say nothing
- No concluding paragraphs that just summarize

Target length: 800-1200 words. Save to drafts/.
```

**Result:** Better voice, but the agent still misses structural issues. It writes 1,500 words when the target is 1,200. It includes headers but no code blocks for technical content.

**Failure mode:** No length enforcement. No structure enforcement for technical content specifically.

### Iteration 3: Tighten Structure and Length

We add explicit structure requirements and a length gate:

```markdown
## Structure (for technical posts)
1. **The Problem** (2-3 sentences max)
2. **What It Is** (with code example)
3. **Why It Matters** (concrete scenarios)
4. **How to Use It** (step-by-step with code)
5. **The Math / The Impact** (quantify the benefit)
6. **Getting Started** (3-5 bullet steps)

## Length Gate
- Target: 800-1200 words
- If draft exceeds 1,200 words, cut before expanding
- Prefer shorter and dense over longer and padded
```

**Result:** Posts hit the length target. Structure is consistent. But the agent sometimes references the skill file itself in the output ("As your SKILL.md says...").

**Failure mode:** Meta-leakage. The agent references the skill instructions in the output.

### Iteration 4: Add Output Hygiene

```markdown
## Output Rules
- Never reference this skill file or its instructions
- Never mention "the prompt" or "the task"
- The post should read like the author wrote it directly, not via a skill
```

**Result:** Clean output. Consistent structure. Correct length. Right voice. The skill now produces reliable blog posts.

### Iteration 5: Edge Cases

One more run catches a final issue — the agent doesn't include source URLs for claims. One more update:

```markdown
## Sourcing
- Every factual claim must include a source URL as a markdown link
- Prefer primary sources (GitHub repos, official docs, original papers)
- No source = cut the claim
```

After 5 iterations, the skill produces publication-ready blog posts. Every time.

## Why This Works Better Than Prompt Engineering

The recursive pattern works because each iteration is **grounded in a real failure**. You're not guessing what might go wrong — you're fixing what *actually* went wrong.

Compare this to the "write a perfect prompt upfront" approach:

- **Upfront prompting:** You guess 20 edge cases, write 2,000 words of instructions, and the agent still fails on case #21.
- **Recursive building:** You write 100 words, run it, fix the specific failure, repeat. After 5 rounds, you've covered the 5 edge cases that actually matter.

The key insight: **custom skills built iteratively outperform generic downloaded ones.** A skill tuned to your specific workflow, codebase, and failure modes will always beat a one-size-fits-all prompt. The agent needs context from real runs to build reliable skills.

## The Skill File Format

For reference, here's the complete anatomy of a well-structured skill:

```markdown
---
name: skill-name
description: >
  One-line description of what this skill does and when to trigger it.
  This field is used for automatic skill selection.
---

# Skill Title

Brief overview of what this skill does and when to use it.

## Approach

High-level strategy. What to think about before executing.

## Steps

1. Step one with specific command or action
2. Step two
3. Step three

## Rules

- Hard constraints that must always be followed
- Anti-patterns to avoid
- Edge case handling

## Output

- What the final deliverable looks like
- Where to save it
- Format requirements
```

The frontmatter (`name` and `description`) is used by the agent's skill selection system. The body is the actual instruction set. Keep it tight — every line should exist because a previous iteration failed without it.

## Implementation Guide

Here's how to start building skills recursively with your AI agent:

**Step 1: Write a minimal skill.** Don't try to be comprehensive. Cover the happy path in 10-20 lines. Save it as `SKILL.md` in your skills directory.

**Step 2: Run the task.** Give the agent a real task that exercises the skill. Don't use toy examples — use actual work.

**Step 3: Identify the failure.** What went wrong? Be specific. "The output was too generic" is not actionable. "The agent used filler phrases like 'Let's dive in' and 'In today's world'" is actionable.

**Step 4: Update the skill.** Add a rule, constraint, or pattern that specifically addresses the failure. Don't over-correct — fix just the one thing.

**Step 5: Re-run.** Same task, updated skill. Did it fix the issue? Did it introduce a new one?

**Step 6: Repeat until reliable.** Most skills converge in 3-5 iterations. If you're at iteration 7 and still seeing new failures, the task might be too broad — split it into smaller skills.

## The Meta-Pattern

Recursive skill building is itself a skill. The first time you do it, it feels slow. Writing a skill, running it, fixing it, re-running — that's 4 steps for what could have been one prompt.

But skills are **reusable**. The blog-post skill we built over 5 iterations? It now produces a solid post every time we use it. We've run it dozens of times since. The 5 iterations of upfront cost have paid for themselves many times over.

This is the same pattern that works for any system that learns from failure. Test-driven development. Kaizen in manufacturing. Post-mortems in engineering. The specific mechanism differs, but the loop is the same: try, fail, fix, repeat.

Your AI agent is no different. It won't get reliable through better prompts alone. It gets reliable through iteration — and skills are the vehicle for capturing what each iteration teaches.

**Sources:**
- Greg Isenberg's podcast on AI skill building (180K+ views, April 2026)
- Chase AI's recursive skill methodology (114K+ views, April 2026)
- Andrej Karpathy's auto-research methodology for self-improving AI workflows
