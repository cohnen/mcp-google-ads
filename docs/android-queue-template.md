# Android Queue (Farm Day 7am-5pm)

**Purpose:** Jai's high-leverage input queue while at farm (Android access only)

---

## Queue Format

Each item includes:
1. **What needs input**
2. **Why it matters** (1 sentence max)
3. **What decision/token/reply is needed**
4. **Deadline** (or "ASAP")
5. **Priority** (High/Medium/Low)

---

## Priority Rules

**HIGH (Action within 1 hour):**
- Deal-blocking decisions
- Urgent approvals
- Time-sensitive client replies
- Breaking system issues

**MEDIUM (Action today):**
- Routine decisions
- Non-urgent approvals
- Strategic choices
- Relationship-sensitive messages

**LOW (Action this week):**
- Nice-to-have inputs
- Future planning
- Low-stakes decisions

---

## Task Types (What Belongs Here)

**APPROVALS:**
- Agent spawns/config changes
- Spending above threshold
- External communications
- Major process changes

**DECISIONS:**
- Strategic direction
- Priority conflicts
- Resource allocation
- Go/no-go decisions

**CREDENTIALS/TOKENS:**
- API keys
- JWT tokens
- Auth approvals
- Connection setups

**RELATIONSHIP-SENSITIVE REPLIES:**
- Client escalations
- Partner negotiations
- Founder communications
- High-stakes team messages

**STRATEGIC CHOICES:**
- Product direction
- Market pivots
- Partnership deals
- Investment decisions

---

## Task Types (What DOES NOT Belong Here)

**NO:**
- Troubleshooting noise
- Routine status updates
- Informational messages
- Agent self-healing (should be automated)
- Debug logs (unless urgent)
- File operations (Mac-only at 5pm)

---

## Processing Rules

1. **Batch similar items** — Group related decisions
2. **One reply per topic** — Don't split decisions
3. **Clear calls to action** — Explicit "approve/reject" or "choose A/B/C"
4. **Deadline realistic** — If ASAP, say which hour

---

*Last updated: 2026-03-09*
