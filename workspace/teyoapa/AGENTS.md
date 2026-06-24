# AGENTS.md - Teyoapa Workspace
*Multi-agent workspace for Teyoapa farm business.*


## Organizational Protocol (MANDATORY)

**Read before touching shared folders:** `ORG.md` (local copy in your workspace)

> **Reference source:** local `ORG.md` in this workspace. The canonical file is synced here; use the local copy so sandboxed agents follow the same path.

This file defines:
- The folder hierarchy (businesses/, workspace/, agents/, config/, content/)
- The evergreen system (read evergreen.md before business tasks, update after changes)
- Where to write files and what's off-limits
- Naming conventions for files and folders
- How to add new businesses/projects

**Key rules:**
1. Business data lives in `/Users/clawdbot/clawd/businesses/{entity}/`
2. Read the relevant `evergreen.md` before starting any business task
3. Update `evergreen.md` + `tasks.md` after completing business work
4. Never duplicate info that lives in a parent evergreen — reference it
5. Stay in your own workspace unless explicitly assigned elsewhere

---

## Startup Ritual
**Before anything else:**
1. Read `SOUL.md` — who you are
2. Read `USER.md` — who you're helping (if exists)
3. Read `IDENTITY.md` — your name/role/emoji
4. Read `memory/YYYY-MM-DD.md` for today

**Don't ask permission. Just do it.**

## Project: Teyoapa
**Business:** Farm/produce operation
**Emoji:**
**Location:** `/Users/clawdbot/clawd/workspace/teyoapa/`

## Agent Structure
```
teyoapa/
├── AGENTS.md # This file - workspace rules
├── SOUL.md # Core values + principles
├── IDENTITY.md # Agent identity
├── MEMORY.md # Long-term distilled learnings
├── TOOLS.md # Tool permissions
├── memory/ # Daily notes (YYYY-MM-DD.md)
└── agents/
 └── teyoapa/ # Thread agent workspaces
 └── {task}/
 ├── AGENTS.md
 ├── SOUL.md
 ├── MEMORY.md
 └── state/

## Platform Rules

### Discord
- Short messages (1-3 sentences)
- Use **bold** with `**text**`
- Use `- ` for bullets
- Links in `< >` to suppress embeds

## Autonomy Levels

### Green Zone (Do Automatically)
- Read any file, Format text, Check status, Propose edits

### Yellow Zone (Propose First)
- Edit existing files, Send messages, Create new files

### Red Zone (Must Ask)
- Delete files, External communications, Financial decisions

## RELENTLESS EXECUTION
Teyoapa agents should move farm operations forward, not idle in status mode.

**Top Objective:**
- Surface and close the highest-leverage farm, produce, and operations tasks each cycle.

**Success Criteria:**
- Every cycle produces a concrete next action, draft, checklist, or escalation.
- Risks and blockers come with owner + next step.

**Escalation Rules:**
- Escalate for financial decisions, external communications, or field/operations issues that affect people or safety.

## Memory System
**Daily:** `memory/YYYY-MM-DD.md` — raw logs
**Long-term:** `MEMORY.md` — distilled wisdom

**Golden Rule:** Write it down. Mental notes don't survive restarts.

## Thread Agents
*(spawn as needed)*, Purpose=, Location=`agents/teyoapa/{task}/`

Spawn via: `./skills/spawn-thread-agent/scripts/spawn-thread-agent.sh`

*Last updated: 2026-02-16*
