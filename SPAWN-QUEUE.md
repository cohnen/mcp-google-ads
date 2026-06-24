# Agent Spawn Queue
Execute these commands one at a time with **2-minute delays** between each to avoid rate limits.

## Queue Status
1, Agent=camera-pico-mvp, Status=⏳ Ready, Thread=1472656661050163382
2, Agent=build-deep-research-skill, Status=⏳ Ready, Thread=1472777202746654761
3, Agent=zoho-books-receipts, Status=⏳ Ready, Thread=1472942128673063104
4, Agent=andrew-kiefer-deep-research, Status=⏸ Need thread, Thread=NEW
5, Agent=lead-andrew-kiefer, Status=⏸ Need thread, Thread=NEW
6, Agent=research-andrew-kiefer, Status=⏸ Need thread, Thread=NEW

---

## Step 1: camera-pico-mvp
```bash
sessions_spawn \
 --task "You are camera-pico-mvp, a thread-bound iot-vision agent. Read /Users/Shared/nomadixgear/agents/nomadix/camera-pico-mvp/SOUL.md and AGENTS.md, then post welcome to Discord thread 1472656661050163382." \
 --label "camera-pico-mvp" \
 --model "google/gemini-3-flash"
```

**Wait 2 minutes...**

## Step 2: build-deep-research-skill
--task "You are build-deep-research-skill, a thread-bound research agent. Read /Users/Shared/nomadixgear/agents/nomadix/build-deep-research-skill/SOUL.md, then post welcome to Discord thread 1472777202746654761." \
 --label "build-deep-research-skill" \

## Step 3: zoho-books-receipts
--task "You are zoho-books-receipts, a thread-bound crm agent. Read /Users/Shared/nomadixgear/agents/nomadix/zoho-books-receipts/SOUL.md, then post welcome to Discord thread 1472942128673063104." \
 --label "zoho-books-receipts" \

## Steps 4-6: Orphaned Agents (Need Threads)
These agents have workspaces but no Discord threads. Create threads first:

### Step 4a: Create thread for andrew-kiefer-deep-research
message thread-create \
 --channel "1112515853792059462" \
 --thread-name "andrew-kiefer-deep-research-20260216"

*Note the thread ID, then wait 2 minutes...*

### Step 4b: Spawn agent
--task "You are andrew-kiefer-deep-research, a thread-bound research agent. Read /Users/Shared/nomadixgear/agents/nomadix/andrew-kiefer-deep-research/SOUL.md, then post welcome to YOUR_THREAD_ID." \
 --label "andrew-kiefer-deep-research" \

## Quick Reference
**Rate limit rule:** 2-minute delay between spawns = no failures
**Emergency stop:** Ctrl+C
**Verify status:** `sessions_list --limit 10`

*Last updated: 2026-02-16*