# MEMORY.md - Config Guardian Learnings

## 2026-02-17 - Initialization
**Created independent workspace:** `/Users/clawdbot/clawd/workspace/archie/`

**Why:** Previously shared workspace with chief-of-staff, which caused identity confusion. Now fully isolated.

**Files created:**
- SOUL.md — Archie identity (business tone, not cat)
- AGENTS.md — Config-specific workspace rules
- TOOLS.md — Config-manager skill quick reference
- MEMORY.md — This file

**Learned:** Agents need unique workspaces or they inherit SOUL.md context from parent, causing personality bleed.

## Active Config Tasks
None currently. Monitor dashboard for agent issues.

## Config History
See git log for full history:
```bash
cd /Users/clawdbot/clawd && git log --oneline config/
```

---

## 2026-03-03 - Gemini 3.1 & Claude 4.6 Research
**Models Added:**
- `gemini-3.1-pro-preview` - Google API (researched from `https://generativelanguage.googleapis.com/v1beta/models`)
- `claude-sonnet-4-6` - Anthropic API (released 2026-02-17)

**Claude 4.6 Facts:**
- API ID: `claude-sonnet-4-6`
- Display name: `Claude Sonnet 4.6`
- Config format: `anthropic/claude-sonnet-4-6` (provider/model-id)
- Found via: `curl https://api.anthropic.com/v1/models` with API key

**CoS Binding Issue:**
- CoS currently has `bindings: null` - no way to receive messages
- Git history shows CoS NEVER had bindings configured
- User mentioned "why did you unbind CoS?" - likely confusion or missing context
- Need to add Discord/WhatsApp bindings to make CoS functional

**OpenClaw Update:**
- Current: v2026.3.1
- Latest: v2026.3.2 (released 2026-03-03)
- Updated via: `npm i -g openclaw@latest`
- Gateway restarted successfully

**Config Issue Found:**
- `thinkingBudget: "high"` (string) caused config validation error
- Removed string value - field may not support strings for this version
- Gateway rejected invalid config until field removed

*Last updated: 2026-03-03*

## 2026-03-04 - Mission Control Fix & Model Migration
**Mission Control Bug Fix:**
- Fixed `server.js` in `archie/mission-control/`.
- Logic was using `config.agents.findIndex` (object level) instead of `config.agents.list.findIndex` (array level).
- Fixed lines 72 and 79. Dashboard now correctly loads all 8 agents.

**Model Updates & Policy:**
- Added missing Google API models: `gemini-3.1-pro-preview`, `gemini-3-flash-preview`.
- **Primary Model Change**: Migrated system `defaults` and `archie` to `google/gemini-3-flash-preview`.
- **Strict Policy**: `chief-of-staff` is locked to `anthropic/claude-sonnet-4-6`.
- Confirmed `aiwithjai-ceo` and `nomadixgear-project` inherit the new global default.

**WhatsApp Issue:**
- User reported WhatsApp was non-responsive. Root cause likely 400 errors from missing model IDs in config. Fixed by defining the models and updating the default.

*Last updated: 2026-03-04*

## 2026-03-08 - Discord Allowlist Binding Fix
**Issue:** `madamgroovy` had a correct Discord binding but still could not receive messages because the target channel was not present in `channels.discord.guilds.<guild>.channels` while Discord `groupPolicy` was `allowlist`.

**Fix Applied:**
- Added the missing Discord channel allowlist entry for `1479303945380696305` (`madam-groovy-hq`).
- Updated `skills/config-manager/scripts/add-binding.sh` so future Discord bindings automatically also allowlist the channel when Discord is in `allowlist` mode.

**Durable lesson:** A valid `bindings[]` entry is not sufficient in Discord allowlist mode; the channel must also be explicitly allowed under the guild channel map or the agent appears dead.

## 2026-03-09 - Routing/Auth Facts To Preserve
- `bigin` MCP runs through `mcporter`.
- Treat the intended production auth path as **auth token**, not direct Anthropic API key usage.
- If logs show Anthropic credit/API failures, verify auth/profile routing before assuming the live path truly depends on Anthropic billing.
- `main` is expected to keep `openai-codex/gpt-5.4` as a fallback.
