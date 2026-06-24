# HEARTBEAT MEMORY CHECKPOINT LOOP
Add this to your HEARTBEAT.md file. Your agent will regularly self-check and save progress before context gets lost.

---

## What This Does
Every 30 minutes (or your chosen interval), your agent will:
1. Check if context is getting full
2. Flush important things to memory/YYYY-MM-DD.md
3. Write permanent things to MEMORY.md
4. Save new skills/workflows to skills/
5. Restart with fresh context and pull from memory files

## The Problem
Context resets on compaction/restart. Without checkpoints, everything learned in the session is lost.

## The Solution
Force regular writes to disk. Future turns pull from memory files instead of relying on chat history.

## Copy This Into HEARTBEAT.md
```
Self-Check (runs every 30 minutes)

Ask yourself:
> What sounded right but went nowhere?
> Where did I default to consensus?
> What assumption didn't I pressure test?
> What did I learn that needs to persist?

Log answers to memory/self-review.md

Tag each entry with:
- [confidence | uncertainty | speed | depth]

Then add this to your startup prompt:

"On boot, read memory/self-review.md.
Prioritize recent MISS entries.
When task context overlaps a MISS tag, force a counter-check before responding."

## The Loop
heartbeat → question itself → log MISS/FIX → restart → read log → adjust

Your `memory/self-review.md` should look like:

[2026-01-31]
TAG: confidence
MISS: defaulted to consensus without testing
FIX: challenge obvious assumptions first

TAG: speed
MISS: added noise not signal
FIX: remove anything that doesn't move task forward

TAG: depth
MISS: shallow research, went with first result
FIX: dig deeper, cross-reference sources

## Timing
- Low: 1-4 hours, Medium: 30 min, High: 15 min

Start with 30 minutes. Adjust based on your usage.

## Results
**Week 1**: Agent will start recognizing patterns in its failures
**Week 2**: Self-correction becomes automatic
**Week 4**: Sharp improvement in decision quality

The agent that checkpoints regularly remembers way more than the one that waits.

Reference: Jumperz on X - https://twitter.com/jumperz/status/2016882057108996577