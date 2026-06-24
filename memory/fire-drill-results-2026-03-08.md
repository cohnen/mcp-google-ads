# Watchdog v2 Fire Drill Results
*Date: 2026-03-08 7:53 PM CST*

---

## DRILL EXECUTION

**What was tested:** Watchdog v2's ability to detect and auto-recover from corrupted configuration.

**Test method:**
1. Backed up working `openclaw.json`
2. Injected invalid field (`BREAKING_INVALID_JSON_TEST`) to corrupt config
3. Monitored watchdog audit logs to see if it detected the issue
4. Checked if watchdog auto-recovered

---

## FINDINGS

### ✅ Detection: WORKING
- Watchdog v2 **DID detect** the issue
- Audit log shows: "Gateway UP but config is CORRUPT"
- It immediately moved to recovery path

### ❌ Recovery: FAILED
- Diagnostic session crashed with exit code 1
- Audit log shows OpenCode help text was dumped (invalid flags)
- Recovery never completed
- Next cycle showed "Gateway UP, config valid - all healthy" (false positive)

### 🐛 Root Cause Identified
**Watchdog script bug:** Invalid OpenCode flags
- Script used: `-a never -s danger-full-access`
- OpenCode's `opencode run` does NOT support these flags
- These caused diagnostic session to fail immediately
- Gateway never restarted with valid config

---

## BUG FIX APPLIED

**File:** `~/.openclaw/scripts/watchdog-v2.sh`

**Change:** Removed invalid flags from diagnostic call
```diff
- output=$("$OPENCODE_BIN" run -C "$OPENCLAW_HOME" -m "$DIAGNOSTIC_MODEL" -a never -s danger-full-access "$prompt" 2>&1)
+ output=$("$OPENCODE_BIN" run -C "$OPENCLAW_HOME" -m "$DIAGNOSTIC_MODEL" "$prompt" 2>&1)
```

**Status:** ✓ Syntax validated, fix applied

---

## LESSONS LEARNED

1. **Watchdog can detect** config corruption ✅
2. **Watchdog cannot recover** if diagnostic crashes ❌
3. **Permission flags** are NOT available in `opencode run` CLI
4. **Validation function** (`validate_config`) only checks JSON syntax, not semantic validity
5. **OpenCode session** is the right recovery path for Jai to use manually

---

## OPEN QUESTIONS

1. **Are permission flags needed?** OpenCode's non-interactive `run` may not support `-a`/`-s` flags. If sandbox control is needed, it might need to be configured differently (server-side config vs CLI flags).

2. **Semantic validation:** Should `validate_config()` also check for known invalid fields beyond JSON syntax? Could catch issues earlier.

3. **Context7 integration:** Not yet tested — need to verify if OpenCode run can access Context7 MCP during watchdog execution (non-interactive).

---

## RECOMMENDATION

**Do another fire drill after:**
1. Context7 is verified working in OpenCode run mode
2. This bug fix is confirmed to allow successful recovery
3. Diagnostic agent can actually execute repair commands

**OR:** Accept current state as "detection works, recovery needs human" and document that limitation.

---

*Documented by: Clawver Shipps*
*Recovery SOP created:* `/Users/clawdbot/clawd/OPENCLAW_RECOVERY_SOP.md`
