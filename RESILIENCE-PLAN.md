# System Resilience Plan
*Last updated: 2026-03-08*

Three parallel tracks. Each one independently valuable. Execute in order.

---

## Track 1: Sandbox Per Agent + Upward Information Flow

### Problem
- One broken agent config (e.g. bad webhook field) crashes validation for all 8 agents
- No isolation — a rogue agent can affect others
- No structured way for sub-agents to surface findings upward

### What Sandbox Mode Does
Sets `sandbox.mode` per agent in `openclaw.json`. Options:
- `"off"` — default, no isolation
- `"tool"` — restricts tool access to declared list only
- `"strict"` — full process isolation, agent can't see other agents

### Plan

#### Step 1A: Enable sandbox per agent (via Archie config-manager scripts)

Priority tiers:

*Core (keep unrestricted — they need cross-agent visibility):*
- `chief-of-staff` → `sandbox: { mode: "off" }` (orchestrator, needs full access)
- `archie` → `sandbox: { mode: "off" }` (config guardian, needs full access)

*Operational (tool-restricted):*
- `nomadixgear-project` → `sandbox: { mode: "tool" }`
- `nomadix-po` → `sandbox: { mode: "tool" }`
- `aiwithjai-ceo` → `sandbox: { mode: "tool" }`
- `muse-smm` → `sandbox: { mode: "tool" }`
- `zoho-books-receipts` → `sandbox: { mode: "tool" }`
- `teyoapa` → `sandbox: { mode: "tool" }`

#### Step 1B: Information flow upward — announcement pattern

For sandboxed agents to push findings upstream, use delivery.mode = "announce" with channel targeting.

Pattern for sub-agents reporting to chief-of-staff:
```json
"delivery": {
  "mode": "announce",
  "channel": "whatsapp",
  "to": "+5212281698360"
}
```

For parallel agent coordination (e.g. nomadix-po + nomadixgear-project both need to report):
- Each posts to their own Discord channel
- chief-of-staff monitors via session_status + scheduled digest crons
- No direct cross-agent session_send needed (avoids cross-session visibility issue)

#### Step 1C: Fix Discord webhook config (immediate)

Root cause: OpenClaw updated `discord` top-level → `channels.discord`. Webhooks were added under `discord` before the migration, now config validation rejects them.

Fix: Webhooks now live inside `channels.discord.guilds[].webhooks` or `bindings[].webhook`.

Action: Check current bindings structure and migrate webhook fields via Archie.

```bash
# Verify current channels.discord structure
cat ~/.openclaw/openclaw.json | python3 -c "
import json,sys
d=json.load(sys.stdin)
print(json.dumps(d['channels']['discord'], indent=2))
"
```

---

## Track 2: Split into Multiple Gateway Profiles — Archie First

### Problem
Single `openclaw.json` = single point of failure. If it breaks:
- All 8 agents go down simultaneously
- No recovery agent is running to fix it
- Archie can't help if Archie is also down

### Architecture

Three profiles:

```
Profile A: core.openclaw.json        (port 18789 — default)
  - chief-of-staff
  - archie
  - zoho-books-receipts

Profile B: nomadix.openclaw.json     (port 18790)
  - nomadixgear-project
  - nomadix-po

Profile C: social.openclaw.json      (port 18791)
  - aiwithjai-ceo
  - muse-smm
  - teyoapa
```

### Why Archie in Profile A (Core)

If Profile B or C breaks:
- Profile A (core) stays up
- Archie is still running
- Archie can fix the broken profile
- chief-of-staff can still receive messages

If Profile A breaks: that's the nuclear case. Recovery = manual.
→ Mitigation: Profile A is minimal (3 agents, fewer moving parts).

### Implementation Steps

#### Step 2A: Create separate config files

```bash
# Copy base config
cp ~/.openclaw/openclaw.json ~/.openclaw/nomadix.openclaw.json
cp ~/.openclaw/openclaw.json ~/.openclaw/social.openclaw.json

# Strip each to only its agents using jq
# (Archie will do this via config-manager scripts)
```

#### Step 2B: Register as separate LaunchAgents

Each profile needs its own LaunchAgent plist:
```xml
<!-- com.openclaw.nomadix.plist -->
<key>ProgramArguments</key>
<array>
  <string>/path/to/openclaw</string>
  <string>gateway</string>
  <string>start</string>
  <string>--config</string>
  <string>/Users/clawdbot/.openclaw/nomadix.openclaw.json</string>
  <string>--port</string>
  <string>18790</string>
</array>
```

#### Step 2C: Cross-profile communication

Profiles communicate via:
- Discord channels (each profile has its agents bound to Discord)
- WhatsApp (chief-of-staff receives all)
- Direct sessions_send with explicit gateway URL:
  ```javascript
  sessions_send({
    sessionKey: "agent:archie:discord:channel:...",
    gatewayUrl: "ws://127.0.0.1:18789",  // target core profile
    message: "..."
  })
  ```

#### Step 2D: Rollout order

1. Create `core.openclaw.json` (chief-of-staff + archie + zoho-books)
2. Test: restart only core profile, verify Discord/WhatsApp still work
3. Create `nomadix.openclaw.json` (nomadixgear-project + nomadix-po)
4. Test: restart nomadix profile, verify core is unaffected
5. Create `social.openclaw.json` (aiwithjai-ceo + muse-smm + teyoapa)
6. Test: restart social profile, verify core + nomadix are unaffected
7. Remove redundant agents from original `openclaw.json`

---

## Track 3: Git Branch Config Isolation

### Problem
- All config changes go to `main` branch
- A bad commit breaks production immediately
- No staging/testing environment

### Branch Strategy

```
main          — production (what the gateway loads)
config/staging — tested changes, PR into main
config/archie  — Archie's working branch
config/nomadix — nomadixgear-specific changes
```

### Implementation

#### Step 3A: Set up branch protection on main

```bash
cd /Users/clawdbot/clawd

# Create staging branch
git checkout -b config/staging

# Create agent-specific branches
git checkout -b config/archie
git checkout -b config/nomadix
git checkout -b config/social

git checkout main
```

#### Step 3B: Pre-commit hook already exists

The hook at `.git/hooks/pre-commit` validates agent configs.
Extend it to also:
1. Validate JSON schema for all config files
2. Run `openclaw doctor` dry-run
3. Block commits that would break the gateway

#### Step 3C: Promotion workflow

```
config/archie → config/staging → main
```

1. Archie makes changes on `config/archie`
2. Archie tests on staging gateway
3. Archie PRs to `config/staging`
4. chief-of-staff reviews and merges to `main`
5. Gateway auto-reloads on `main` change (via file watcher or manual restart)

#### Step 3D: Rollback is instant

```bash
# Bad commit detected
git revert HEAD --no-edit
# or
git checkout main~1 -- config/
```

---

## Execution Order

### Immediate (this session)
1. Fix Discord webhook config issue (Track 1C) — active error, fix now
2. Enable sandbox mode for 6 operational agents (Track 1A) — via Archie scripts

### This Week
3. Set up git branches for config isolation (Track 3A-B)
4. Create `core.openclaw.json` with chief-of-staff + archie (Track 2, step 2A-2D)

### Next Week
5. Create nomadix + social profiles (Track 2, steps 2C-2G)
6. Implement full promotion workflow (Track 3C-D)
7. Test: intentionally break a non-core profile, verify core stays up

---

## Success Criteria

- [ ] Breaking nomadix-po config does NOT affect chief-of-staff
- [ ] Breaking social profile does NOT affect core or nomadix
- [ ] Archie stays up when any other profile breaks
- [ ] Config changes flow through staging before hitting main
- [ ] Webhook config errors resolved (no more "discord config moved" warnings)
- [ ] Rate limit overlap reduced (max 2 agents per time slot)

---

*This plan should be executed by Archie for config changes and chief-of-staff for orchestration.*
*Archie: start with Track 1C (webhook fix) then Track 1A (sandbox mode).*
