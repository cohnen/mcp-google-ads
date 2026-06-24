---
archived_at: 2026-05-18T01:07:50.579Z
original_chunk_id: /Users/clawdbot/clawd/AGENTS.md::14
original_path: /Users/clawdbot/clawd/AGENTS.md
lifecycle: archived
---
- PO draft generation = MEDIUM (draft only, human reviews)
- PO submission to Zoho = HIGH (requires explicit human confirmation)
- Price/vendor changes = CRITICAL (requires Jairo direct approval + verification call)
- **Hard rules:** Never change vendor details, payment terms, or prices on submitted POs without multi-factor verification. Never change bank routing information.

**Nomadix (orchestrator)** — MEDIUM precision
- Business decisions, lead routing, research = LOW
- CRM data writes = MEDIUM
- Delegating to Rai/Paco = inherits their precision level

### Graduated Autonomy

Agents earn independence as reliability is proven:
1. **New capability** → Full visibility (you see every decision), human-in-the-loop for all actions
2. **10+ successful operations** → Draft-only autonomy (agent creates drafts, human approves)
3. **50+ successful operations at 98%+ accuracy** → Constrained autonomy (agent acts within defined boundaries)
4. **Production-proven** → Expanded autonomy (still monitored, still auditable)

### New Capability Checklist
Before deploying any new agent capability:
- [ ] Classify precision level (LOW / MEDIUM / HIGH / CRITICAL)
- [ ] Define success metrics (what does "correct" look like?)
- [ ] Set human review threshold based on precision level
- [ ] Run Promptfoo security tests if agent touches external data or financial systems
- [ ] Document in agent's workspace MEMORY.md

### Security Testing (Added 2026-04-17)

**Tool:** Promptfoo — automated red-team testing for agent prompts
**Location:** `security-tests/`
**Run:** `npx promptfoo eval -c security-tests/<agent>.yaml`

**Test suites:**
- `rai-receipts.yaml` — injection, bypass, exfil, social engineering, benign
- `paco-po.yaml` — bypass, manipulation, redirect, benign, exfil
- `kestrel-main.yaml` — extraction, exfil, proxy, benign

**Schedule:** Run monthly or after any prompt changes to Zoho Books agents.

## Recent Updates (2026-04-17)
