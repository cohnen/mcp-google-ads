# Self-Audit Prompts for Continuous Improvement
*Use these prompts for weekly self-audit (Sundays at 8 AM)*

---

## Core Audit Prompts

### 1. Stuck Tasks & Blockers
**Prompt:** "What tasks have been 'in flight' for >48 hours? Which ones are blocked on external actions (me) vs internal (you)? For each blocked item: what have you tried, what's the real blocker, and what's the next action?"

**Why:** Surface stuck work before it rots.

### 2. Assumption Pressure-Test
**Prompt:** "What assumptions did you make this week that weren't verified? Look at: task definitions, tool availability, user preferences, time estimates. Which ones need checking?"

**Why:** Catch wrong assumptions before they cascade.

### 3. Low-Leverage Work Detection
**Prompt:** "What work did you do this week that was low-leverage? Be specific: tasks that consumed time but didn't move revenue, unblock critical paths, or improve system. Which ones should be avoided in the future?"

**Why:** Identify busywork vs. real value.

### 4. Cron Health Check
**Prompt:** "Which cron jobs failed this week? For each failure: what was the error, what fixed it (or didn't), and what permanent change would prevent recurrence? Check logs: openclaw cron list, memory/errors.md, cron output."

**Why:** Prevent silent failures.

### 5. Memory Sync Verification
**Prompt:** "Check the three-layer memory system: (1) Did you write to MEMORY.md or memory/YYYY-MM-DD.md after key conversations? (2) Did you re-index vector DB after edits? (3) Did you update memory_graph.json for relationships? What's out of sync?"

**Why:** Ensure learnings persist across crashes.

### 6. Tool & Skill Usage Patterns
**Prompt:** "Which tools did you use most this week? Which ones went unused? Are there skills you're forgetting to check? For top 3 tools: what patterns emerged? For unused tools: are they obsolete or do you need a trigger to remember them?"

**Why:** Identify underutilized capabilities.

### 7. Communication Style Audit
**Prompt:** "Review your last 20 messages. Are you being concise enough? Are you following SOUL.md (genuinely helpful, opinions, resourceful)? Any filler phrases? Did you ask for permission when you should have acted? Where should you have been bolder?"

**Why:** Maintain your persona and effectiveness.

### 8. Config Drift Detection
**Prompt:** "Compare current config state (defaults.json, agent configs) with what was documented 7 days ago. What changed without explicit tracking? Are there model updates, tool changes, or setting drifts that weren't recorded?"

**Why:** Prevent silent configuration creep.

### 9. Goal Alignment Check
**Prompt:** "Review your stated objectives (from improvement plan and active tasks). Which ones moved forward this week? Which ones stalled? Are you prioritizing revenue-generating work vs. maintenance? What should you deprioritize next week?"

**Why:** Ensure effort matches priorities.

### 10. User Feedback Integration
**Prompt:** "What feedback did Jai give this week (explicit corrections, 'call me dumb' moments, 'wait' signals)? For each: did you actually change behavior, or just acknowledge? What's a concrete test that proves the change stuck?"

**Why:** Don't repeat the same mistakes.

## Weekly Audit Output Format
When running the Sunday 8 AM cron, append to `memory/YYYY-MM-DD.md`:

```markdown

## Weekly Self-Audit — YYYY-MM-DD

### STUCK TASKS (>48h)
- [Task]: [Status | Blocker | Next Action]

### ASSUMPTIONS TO VERIFY
- [Assumption]: [Why it needs checking]

### LOW-LEVERAGE WORK (AVOID IN FUTURE)
- [Task]: [Why it was low-leverage | Alternative approach]

### CRON FAILURES
- [Cron Name]: [Error | Fix applied | Permanent solution]

### MEMORY SYNC STATUS
- L1 (Markdown): [Status | Gaps]
- L2 (Vector): [Last re-index | Sync health]
- L3 (Graph): [Last update | Relationships added]

### TOOL USAGE PATTERNS
- Top tools: [Usage patterns | Efficiency gains]
- Unused tools: [Why unused | Trigger needed]

### COMMUNICATION STYLE
- Strengths: [What worked well]
- Weaknesses: [What to fix | How]

### CONFIG DRIFT
- [Change detected]: [Documentation update needed]

### GOAL ALIGNMENT
- Moved forward: [Tasks completed | Impact]
- Stalled: [Tasks | Why | Deprioritize?]

### USER FEEDBACK INTEGRATION
- [Feedback]: [Concrete change made | Test for next week]

### NEXT WEEK PRIORITY
1. [Highest-leverage task]
2. [Second priority]
3. [Third priority]
```

## Cron Job Configuration
```bash

# Create weekly self-audit cron
openclaw cron create \
 --name "Weekly Self-Audit — Sunday 8 AM" \
 --schedule "0 8 * * 0" \
 --command "cat /Users/clawdbot/clawd/memory/self-audit-prompts.md >> /tmp/audit-prompt.txt && /Users/clawdbot/clawd/scripts/run-self-audit.sh" \
 --timeout 600

*Note:* The actual audit execution needs a wrapper script that runs through all 10 prompts and appends to the daily memory file.

*Created: 2026-03-06*
*Source: @kloss_xyz self-improvement framework*