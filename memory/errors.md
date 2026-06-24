# errors.md — Mistakes Never Repeated
*Every mistake documented once so it never happens again.*

---

## Format
Each entry: what happened → why it failed → the rule to follow forever.

## Entries

### 2026-02-15 — Config overwrite
**What:** Accidentally overwrote entire `multi-agent-config.json` using `write` tool
**Why:** Tried to make a surgical edit with full file write
**Rule:** NEVER use `write` on config files. Always use config-manager scripts or atomic `edit`. When in doubt, git commit first.

### 2026-02-15 — Agent spawned in wrong channel
**What:** Spawned sub-agent in chief-of-staff channel instead of nomadixgear
**Why:** Did raw `sessions_spawn` without using spawn-thread-agent skill
**Rule:** ALWAYS use `spawn-thread-agent` skill for thread agents. Never raw spawn.

### 2026-02-15 — Workspace missing on spawn
**What:** Spawned sub-agent without creating workspace files (AGENTS.md, SOUL.md, MEMORY.md)
**Why:** Forgot the setup steps
**Rule:** spawn-thread-agent skill handles workspace setup — never skip it.

### 2026-02-16 — Model field corrupted
**What:** main.json model.primary got set to a comma-separated string instead of a single model ID
**Why:** Edit tool matched partial text incorrectly
**Rule:** Always read the file after editing config JSON. Verify with `cat` before committing.

### 2026-02-16 — Async notification promises
**What:** Promised "will ping when done" for sub-agent tasks, but got queued/busy and couldn't follow up
**Why:** Assumed I'd be free to reply when sub-agent finished
**Rule:** Never promise async notifications. Say "spawning now" and let result arrive naturally. If user needs to know, they'll see it or ask.

### 2026-02-18 — Hijacked existing agent's Discord channel for new agent
**What:** Assigned Muse to `aiwithjai-ceo`'s channel (1468740111528362034) instead of a new dedicated one
**Why:** Assumed channel was available without asking
**Rule:** ALWAYS ask for channel ID before binding a new agent. Never assume an existing channel is free.

### 2026-02-18 — Binding format conflict between local config and live config
**What:** Local `config/bindings.json` used `channelId` format; live `openclaw.json` used `peer.id` format. Both were applied, old one won, causing binding conflict.
**Why:** Two config formats coexist; didn't verify which format the live config used
**Rule:** Always use `peer.kind: "channel", peer.id: "<id>"` in bindings — matches live config format. Never mix formats.

### 2026-02-18 — Forgot Discord channel permissions step
**What:** Muse was configured correctly but silent in Discord — bot couldn't see the channel
**Why:** Didn't know `@clawverbot` role must be manually added to each new channel
**Rule:** ~~Manual step required~~ — RESOLVED 2026-02-18. `@clawverbot` now has Manage Channels at guild level. Use `message channel-create` + `message permissions` to fully automate. No user intervention needed.

### 2026-02-21 — Config patch wiped agent list
**What:** Used `gateway config.patch` with partial `agents.list` array — replaced entire list with just Muse, deleting 7 other agents including chief-of-staff fallbacks
**Why:** `config.patch` with `agents.list` replaces the entire array, doesn't merge entries. Used it to update one agent's model.
**Rule:** NEVER use `config.patch` for agent list updates. Use `config-manager` skill scripts (`update-model.sh`) or spawn Archie to make config changes. When updating single agent config, always use proper skill/script, not raw patch.

### 2026-02-24 — Direct jq edits on config files corrupted agent list
**What:** WhatsApp session edited `config/agents/nomadix.json` and `config/bindings.json` directly with jq — bypassing config-manager scripts. Also created `--id.json` artifact from a bad CLI flag. Config became malformed, all agents disappeared. OpenCode had to revert.
**Why:** The config-manager scripts didn't have `add-binding.sh` or `update-prompt.sh`, so took a shortcut with raw jq instead of building the missing script first.
**Rule:** If the config-manager script doesn't exist for what you need → BUILD THE SCRIPT FIRST, then use it. NEVER improvise with raw jq/write/edit on config files. Config files are now chmod 444 — write will fail, which is the point.
**Prevention:** `config/agents/*.json`, `config/manifest.json`, `config/bindings.json` are now read-only (chmod 444). Only config-manager scripts may chmod +w temporarily.

*Add new entries at the bottom. Never delete old ones.*