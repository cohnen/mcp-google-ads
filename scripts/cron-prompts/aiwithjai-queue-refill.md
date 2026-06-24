# AIwithJai Queue Refill (Session-to-X-Queue)

Check whether the AIwithJai X posting queue is running low. If it is, mine recent sessions and hook intelligence for strong thread ideas and enqueue new DRAFT threads into the local X queue.

## Pre-Flight

1. Load AIwithJai business context first:
   ```
   load-business-context business=aiwithjai
   ```

2. Check the queue:
   ```
   cd /Users/clawdbot/clawd/businesses/aiwithjai/smm-automation/x-posting-queue
   node queue.mjs status
   ```

3. If there are already at least 3 days of queued/scheduled content, respond with ONLY: `[SILENT]`

## Intelligence Gathering

If queue coverage is low, gather intelligence from TWO sources:

### Source 1: Hook Performance Intelligence

Read the latest hook intelligence file:
```
/Users/clawdbot/clawd/businesses/aiwithjai/content-systems/latest-hook-performance-intelligence.json
```

Extract:
- Top performing pain angles (by avg engagement)
- Top performing hook patterns
- Which patterns to double down on vs revise/kill
- CTA types that drive engagement

### Source 2: Session Memory

Search inkstone memory for the 5 most valuable recent entries about:
- AI employees / AI workers
- Founder pain / operator struggles
- Workflow automation / business systems
- Agent operations / multi-agent setups

Use `inkstone_memory_search` with queries like:
- "AI employee setup struggles"
- "founder automation pain"
- "workflow that saved time"
- "agent system lesson learned"
- "business automation breakthrough"

For the best sessions, extract: problem, struggle, resolution, and insight.

## Draft Generation

Write 4-6 tweet thread drafts using this formula:

1. **Weight toward proven patterns** — use the top 2-3 pain angles and hook patterns from the intelligence JSON
2. **Avoid underperforming patterns** — skip anything flagged "revise or kill" in recent analytics
3. **Mix formulas** — don't repeat the same hook pattern across all drafts
4. **Mine real stories** — prefer insights from session memory over generic takes

## Writing Rules

- No em dashes
- No AI tropes ("most people", "This is not X. It is Y.", "Let that sink in", "Here's the thing")
- CTA links belong ONLY in reply tweets, not the main thread
- Every tweet must be <= 280 chars
- Use Jairo's lowercase casual voice (read voice-dna.json if available)

## Enqueue

Save each draft as a markdown file in the X queue threads folder, then enqueue:

```bash
cd /Users/clawdbot/clawd/businesses/aiwithjai/smm-automation/x-posting-queue
node enqueue.mjs <thread-file.md>
```

Multiple `## Post` sections are allowed in a single file.

## Verify

After enqueuing, verify:
```bash
node queue.mjs status
node queue.mjs threads
```

## Report

Report ONLY:
- Queue status before and after
- Number of draft threads enqueued
- The hooks used (first line of each thread)
- Which pain angles and patterns you weighted toward (from intelligence data)

If the queue tools or DB are broken, report the exact failure and file/path instead of guessing.
