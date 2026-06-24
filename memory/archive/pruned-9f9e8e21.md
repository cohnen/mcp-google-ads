---
archived_at: 2026-05-18T02:52:54.799Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-08.md::7
original_path: /Users/clawdbot/clawd/memory/2026-03-08.md
lifecycle: archived
---
### Bigin MCP Wrapper — Created
- Script: `/Users/Shared/nomadixgear/tools/bigin-mcp.sh` (executable)
- Config: `/Users/Shared/nomadixgear/tools/config/mcporter.json`
- Docs updated: `/Users/Shared/nomadixgear/TOOLS.md` — deprecated raw Zoho endpoint calls, points to wrapper
- Usage: `./tools/bigin-mcp.sh call getRecords --args '{"module_api_name":"Deals","per_page":50}'`
- Status: Script created and verified help output; NOT yet tested against live Bigin endpoint
- mcporter binary: uses `npx -y mcporter` (portable fallback if no system install)

### Watchdog v2 Fire Drill — Results (Evening)
- EXECUTED fire drill: stopped gateway, attempted config corruption (chmod 444 blocked direct write)
- Made config writable, wrote corrupt JSON, restarted
- RESULT: Watchdog DETECTED gateway down ✅, but FAILED to self-heal ❌
- Root cause found: `-C` flag passed to `opencode run` is INVALID — correct flag is `--dir`
- Evidence: opencode printed its own help/usage text to stdout instead of running diagnostic
- Diagnostic session failed with exit code 1 both times (04:01 and 04:02 UTC)
- Gateway restored by launchd KeepAlive (NOT by watchdog) — watchdog did not heal
- **Fixes applied:**
  1. Changed `-C "$OPENCLAW_HOME"` → `--dir "$OPENCLAW_HOME"` in run_diagnostic()
  2. Added fallback path: if diagnostic fails → attempt direct revert+restart before giving up
- Script patched: `/Users/clawdbot/.openclaw/scripts/watchdog-v2.sh`
- bad-configs dir was empty (corruption path not fully reached before launchd stepped in)
- STILL NEEDS: re-test fire drill with fixed script to confirm end-to-end self-healing works

### System State (10:11 PM)
- Gateway: UP, healthy (24 agents, 664 sessions)
- OpenClaw version: 2026.3.2 (update 2026.3.7 available)
- Watchdog v2: patched (--dir fix + fallback path), not yet re-tested
- Bigin MCP wrapper: created, not yet live-tested
- MadamGroovy: restored, Discord test still pending from user

