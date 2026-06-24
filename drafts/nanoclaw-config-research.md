# Config Resilience Research: NanoClaw vs OpenClaw
*Research completed 2026-03-04 10:00 AM CST*

---

## NanoClaw Architecture Insights

### 1. External Config Store
- **Location:** `~/.config/nanoclaw/mount-allowlist.json` (outside project directory)
- **Purpose:** Defense-in-depth - prevent agent from modifying its own permissions
- **Structure:** JSON with allowedRoots, blockedPatterns, nonMainReadOnly

### 2. Capability-Based Access Control
- Granular permissions: specific file access vs entire directory tree
- Mount allowlist controls which directories outside project agents can access
- Agents execute in isolated Linux containers with filesystem isolation

### 3. Config Example Structure
```json
{
 "allowedRoots": [
 "path": "~/projects",
 "allowReadWrite": true,
 "description": "Development projects"
 },
 "path": "~/Documents/work",
 "allowReadWrite": false,
 "description": "Work documents (read-only)"
 }
 ],
 "blockedPatterns": ["password", "secret", "token"],
 "nonMainReadOnly": true
```

## OpenClaw Current State

### Existing Modular Structure (DISCOVERED)
**Location:** `/Users/clawdbot/clawd/config/`

**Already Has:**
- `agents/` directory with individual agent configs (archie.json, nomadix.json, etc.)
- `defaults.json` for shared settings
- `bindings/` directory for channel bindings
- `apply.sh` script that merges modular configs into `~/.openclaw/openclaw.json`
- `config-guard` skill with pre-commit validation

**Problem:** These files exist but `apply.sh` may not be integrated into workflow
- Last backup in config/ shows old timestamps
- Users likely editing `openclaw.json` directly instead of using modular system

## Proposed OpenClaw Hardening Plan

### Phase 1: Enforce Modular Workflow (IMMEDIATE)
1. **Make openclaw.json read-only** (chmod 444)
2. **Document apply.sh workflow** in AGENTS.md
3. **Test apply.sh end-to-end:**
 - Edit `config/defaults.json` (change a model)
 - Run `./config/apply.sh`
 - Verify `~/.openclaw/openclaw.json` updated correctly
 - Restart gateway
 - Verify agent uses new model

### Phase 2: Add NanoClaw-Style Safety (SHORT-TERM)
1. **Create external config directory:** `~/.config/openclaw/`
2. **Add mount-allowlist.json** for filesystem access control
3. **Add blocked-patterns.json** for sensitive data patterns
4. **Integrate validation** into `apply.sh` to check allowlist before mounting

### Phase 3: Agent Template System (MEDIUM-TERM)
1. **Create `/config/agent-templates/`** directory
2. **Templates for:**
 - Task agent (Gemini Flash, no Anthropic)
 - Orchestrator (Sonnet or Pro)
 - Vision agent (Flash with vision)
 - CRM agent (specific tools)
3. **Add `add-agent-from-template.sh`** script

### Phase 4: Config Versioning & Rollback (ONGOING)
1. **Git-based config tracking** (already in config/ but underutilized)
2. **Auto-backup before changes** (apply.sh already does this)
3. **One-click rollback script** (rollback.sh exists, needs testing)

## Agent Directory SEO Strategy (@johnrushx)

### Concept
- Create discoverable, structured directories for AIwithJai content
- Each directory = topical cluster (e.g., `/ai-with-jai/agent-workflows/`, `/ai-with-jai/ai-tools/`)
- Directories themselves signal topical authority to search engines

### Implementation
1. **Map AIwithJai content clusters:**
 - AI Agents (agent-workflows, automation)
 - AI Tools (product reviews, comparisons)
 - Prompts (prompt engineering, libraries)
 - Workflows (step-by-step guides)

2. **Create directory structure in newsletter workspace:**
 /brands/ai.withjai.com/content/
 ├── agents/
 ├── ai-tools/
 ├── prompts/
 └── workflows/

3. **Generate AEO content per directory** using NotebookLM engine
 - Each directory gets its own robots.txt, sitemap
 - Cross-link between clusters for topical authority

## Summary
**NanoClaw's Key Innovation:** External config + capability-based isolation
**OpenClaw's Advantage:** Already has modular structure, just not enforced
**Action Plan:** Enforce existing modular system + add NanoClaw safety layers

**Next Step:** Test `apply.sh` workflow end-to-end with a model change, then propose to Archie for rollout.