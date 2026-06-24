# deepclaude — Draft for @AIwithJai
# Date: 2026-05-05
# Status: draft

---

## Post Option A: Single tweet

I cut my Claude Code bill 17x with one command.

deepclaude swaps the model behind Claude Code from Anthropic ($15/M tokens) to DeepSeek V4 Pro ($0.87/M).

Same agent loop. Same file editing. Same bash execution. Same git.

Different brain. 17x cheaper.

Here's the wild part: DeepSeek V4 Pro scores 96.4% on LiveCodeBench.

Setup: 1 API key + 1 shell script. 2 minutes.

github.com/aattaran/deepclaude

---

## Post Option B: Thread

**Tweet 1:**
I just replaced the brain inside Claude Code and cut my bill 17x

The tool loop stays. The model changes.

Here's what happened 👇

**Tweet 2:**
The tool is called deepclaude

It's a single shell script that redirects Claude Code's API calls from Anthropic ($15/M output tokens) to DeepSeek V4 Pro ($0.87/M)

Everything still works:
- File reading & editing
- Bash execution
- Git operations
- Subagent spawning
- Autonomous multi-step loops

**Tweet 3:**
"But is DeepSeek as good?"

DeepSeek V4 Pro scores 96.4% on LiveCodeBench

For 94% of coding tasks, you won't notice a difference

For the 6% that need Opus-level reasoning, you can switch back with one flag:
`deepclaude --backend anthropic`

**Tweet 4:**
Setup took me 2 minutes:

1. Get DeepSeek API key (platform.deepseek.com, $5 credit)
2. Set DEEPSEEK_API_KEY env var
3. Run: `deepclaude`

That's it. Your Claude Code now runs on a model that costs 17x less.

**Tweet 5:**
You can also switch backends mid-session without restarting:

`deepclaude --backend or` → OpenRouter ($0.44/M input)
`deepclaude --backend fw` → Fireworks (fastest, US servers)
`deepclaude --backend anthropic` → Back to Claude

It's not permanent. Sets vars per-session, restores on exit.

**Tweet 6:**
The repo hit 1,000+ stars in under 24 hours

People are hungry for this — Claude Code is the best agent UX but $200/month with usage caps hurts

Open source is solving what subscriptions won't

github.com/aattaran/deepclaude

---

## Post Option C: Hot take

Unpopular opinion: Claude Code's best feature isn't Claude

It's the agent loop

The file editing, bash execution, git, subagents — that's the magic

The model is just the brain

And now you can swap the brain for one that's 17x cheaper and still scores 96.4% on LiveCodeBench

github.com/aattaran/deepclaude

---

## Hooks (pick one)

1. "I cut my Claude Code bill 17x with one command."
2. "I just replaced the brain inside Claude Code."
3. "Claude Code's best feature isn't Claude."
4. "$200/month for Claude Code? I pay $12."
5. "The most starred repo this week solves a problem Anthropic won't."
