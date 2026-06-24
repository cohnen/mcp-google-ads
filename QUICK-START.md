# CLAWDBOT QUICK SETUP GUIDE
All critical Clawdbot configurations. Do these now, in order.

---

## ⏱️ TIMELINE (20-30 minutes total)
1. Enable Memory, Time=5 min, Priority= CRITICAL
2. Install QMD, Time=10 min, Priority= CRITICAL
3. Model Routing, Time=5 min, Priority= CRITICAL
4. Security Audit, Time=5 min, Priority= CRITICAL
5. Heartbeat Loop, Time=5 min, Priority= CRITICAL

## STEP 1: Enable Memory (5 min)
**Tell your Clawdbot:**

> "Enable memory flush before compaction and session memory search in my Clawdbot config. Set `compaction.memoryFlush.enabled` to true and set `memorySearch.experimental.sessionMemory` to true with sources including both memory and sessions. Apply config changes."

**Result**: Your agent won't forget things between sessions.

## STEP 2: Install QMD (10 min)
> "Install the qmd-skill from ClawdHub"

Or run: `clawdbot skill install qmd-skill`

**Result**: 95% reduction in token usage. Faster searches. Persistent memory.

## STEP 3: Set Up Model Routing (5 min)
> "I want to use Kimi K2.5 for chat, Opus for coding, and Gemini for research. Set up mode-based routing or agent-level routing."

**Result**: 90%+ savings on API costs.

**Note**: Kimi K2.5 is FREE in OpenCode right now. Limited time.

## STEP 4: Run Security Audit (5 min)
> "Run security audit in deep mode: `clawdbot security audit --deep`"

**Result**: Identifies security vulnerabilities in your setup.

## STEP 5: Add Heartbeat Loop (5 min)
> "Add a self-check checkpoint loop to HEARTBEAT.md that runs every 30 minutes. Log failures to memory/self-review.md and read that file on boot."

**Result**: Agent improves over time by learning from its mistakes.

## Expected Results
- Forgets every session: Remembers everything
- Burning tokens on Opus: Using cheapest model for each task
- Security unknown: Audited and secured
- Random failures: Self-improving

## Reference Files
All detailed guides created in your workspace:

- `/Users/clawdbot/clawd/setup-memory.md` - Memory enablement
- `/Users/clawdbot/clawd/setup-qmd.md` - QMD installation
- `/Users/clawdbot/clawd/setup-model-routing.md` - Multi-model routing
- `/Users/clawdbot/clawd/setup-security.md` - Security setup
- `/Users/clawdbot/clawd/setup-heartbeat.md` - Heartbeat loop

## Ready?
Send me any of these prompts to your Clawdbot and I'll walk you through execution:

1. "Enable memory and search"
2. "Install QMD skill"
3. "Set up model routing"
4. "Run security audit"
5. "Add heartbeat loop"

**Which step do you want to start with?**