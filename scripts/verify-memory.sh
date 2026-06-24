#!/bin/bash
# verify-memory.sh — Independent verification of MEMORY.md claims
# Reads frontmatter claims and checks them against reality.
# Exit 0 = all claims pass, Exit 1 = failures found.
# Usage: ./scripts/verify-memory.sh [--json] [--quiet]
# Cron: 0 9 * * * cd /Users/clawdbot/clawd && ./scripts/verify-memory.sh --quiet || true

set -euo pipefail

MEMORY_FILE="/Users/clawdbot/clawd/MEMORY.md"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
JSON_MODE=false
QUIET_MODE=false
PASS_COUNT=0
FAIL_COUNT=0
WARN_COUNT=0
RESULTS=()

for arg in "$@"; do
  case "$arg" in
    --json) JSON_MODE=true ;;
    --quiet) QUIET_MODE=true ;;
  esac
done

log_pass() {
  PASS_COUNT=$((PASS_COUNT + 1))
  RESULTS+=("PASS: $1")
  $QUIET_MODE || echo "  ✅ PASS: $1"
}

log_fail() {
  FAIL_COUNT=$((FAIL_COUNT + 1))
  RESULTS+=("FAIL: $1 — $2")
  $QUIET_MODE || echo "  ❌ FAIL: $1 — $2"
}

log_warn() {
  WARN_COUNT=$((WARN_COUNT + 1))
  RESULTS+=("WARN: $1 — $2")
  $QUIET_MODE || echo "  ⚠️  WARN: $1 — $2"
}

echo "=== Memory Verification — $(date +%Y-%m-%d\ %H:%M) ===" >&2
echo "" >&2

# --- Check 1: MEMORY.md exists and is readable ---
if [ -f "$MEMORY_FILE" ]; then
  log_pass "MEMORY.md exists at $MEMORY_FILE"
else
  log_fail "MEMORY.md exists" "File not found at $MEMORY_FILE"
fi

# --- Check 2: Memory system — hippocampus plugin ---
PLUGIN_PATH="$HOME/.config/opencode/plugins/memory-system/dist/index.js"
if [ -f "$PLUGIN_PATH" ]; then
  log_pass "Hippocampus plugin exists ($PLUGIN_PATH)"
else
  log_fail "Hippocampus plugin" "Not found at $PLUGIN_PATH"
fi

# --- Check 3: Ollama running with nomic-embed-text ---
OLLAMA_RESPONSE=$(curl -s --max-time 5 http://localhost:11434/api/tags 2>/dev/null || echo "")
if echo "$OLLAMA_RESPONSE" | grep -q "nomic-embed-text"; then
  log_pass "Ollama running with nomic-embed-text model"
elif [ -z "$OLLAMA_RESPONSE" ]; then
  log_fail "Ollama service" "Not responding on localhost:11434"
else
  log_fail "Ollama nomic-embed-text" "Service running but nomic-embed-text model not found"
fi

# --- Check 4: memory.sqlite exists ---
SQLITE_PATH="$PROJECT_DIR/memory/memory.sqlite"
if [ -f "$SQLITE_PATH" ]; then
  SIZE=$(stat -f%z "$SQLITE_PATH" 2>/dev/null || stat -c%s "$SQLITE_PATH" 2>/dev/null || echo "0")
  if [ "$SIZE" -gt 1000 ]; then
    log_pass "memory.sqlite exists ($SIZE bytes)"
  else
    log_warn "memory.sqlite" "Exists but suspiciously small ($SIZE bytes)"
  fi
else
  log_fail "memory.sqlite" "Not found at $SQLITE_PATH"
fi

# --- Check 5: Wiki directory ---
WIKI_PATH="$PROJECT_DIR/wiki"
if [ -d "$WIKI_PATH" ]; then
  ENTITY_COUNT=$(find "$WIKI_PATH/entities" -name "*.md" 2>/dev/null | wc -l | tr -d ' ')
  CONCEPT_COUNT=$(find "$WIKI_PATH/concepts" -name "*.md" 2>/dev/null | wc -l | tr -d ' ')
  if [ "$ENTITY_COUNT" -gt 0 ] || [ "$CONCEPT_COUNT" -gt 0 ]; then
    log_pass "Wiki has content ($ENTITY_COUNT entities, $CONCEPT_COUNT concepts)"
  else
    log_warn "Wiki directory" "Exists but no entity/concept pages found"
  fi
else
  log_fail "Wiki directory" "Not found at $WIKI_PATH"
fi

# --- Check 6: Memory Vault GitHub repo ---
if command -v gh &>/dev/null; then
  if gh repo view jairodriguez/kimaki-memory-vault &>/dev/null; then
    log_pass "Memory Vault GitHub repo accessible"
  else
    log_fail "Memory Vault repo" "gh repo view failed — repo may not exist or auth issue"
  fi
else
  log_warn "Memory Vault check" "gh CLI not available, skipping"
fi

# --- Check 7: Vault local directory and sync ---
VAULT_DIR="$HOME/.kimaki-memory-vault"
if [ -d "$VAULT_DIR" ]; then
  log_pass "Vault local directory exists"
  
  if [ -f "$VAULT_DIR/scripts/sync_vault.sh" ]; then
    log_pass "sync_vault.sh exists"
  else
    log_fail "sync_vault.sh" "Not found in vault"
  fi

  LAST_SYNC_LOG=$(cat /tmp/memory_vault_sync.log 2>/dev/null | tail -1 || echo "")
  if echo "$LAST_SYNC_LOG" | grep -q "VAULT SYNC COMPLETE"; then
    log_pass "Last vault sync completed successfully"
  elif [ -z "$LAST_SYNC_LOG" ]; then
    log_warn "Vault sync log" "No sync log found at /tmp/memory_vault_sync.log"
  else
    log_fail "Vault sync" "Last sync did not complete: $LAST_SYNC_LOG"
  fi
else
  log_fail "Vault local directory" "Not found at $VAULT_DIR"
fi

# --- Check 8: Crontab entries for memory sync ---
CRONTAB_CONTENT=$(crontab -l 2>/dev/null || echo "")
if echo "$CRONTAB_CONTENT" | grep -q "sync_vault"; then
  log_pass "Crontab has vault sync entry"
else
  log_fail "Crontab vault sync" "No sync_vault entry found in crontab"
fi

if echo "$CRONTAB_CONTENT" | grep -q "global-log-sweep"; then
  log_pass "Crontab has global log sweep entry"
else
  log_warn "Crontab log sweep" "No global-log-sweep entry found"
fi

# --- Check 9: Hippocampus SQL dumps in vault ---
DUMP_DIR="$VAULT_DIR/hippocampus/db_dumps"
if [ -d "$DUMP_DIR" ]; then
  DUMP_COUNT=$(find "$DUMP_DIR" -name "*.sql" 2>/dev/null | wc -l | tr -d ' ')
  if [ "$DUMP_COUNT" -gt 0 ]; then
    log_pass "SQL dumps exist ($DUMP_COUNT files)"
  else
    log_warn "SQL dumps" "Directory exists but no .sql files found"
  fi
else
  log_fail "SQL dump directory" "Not found at $DUMP_DIR"
fi

# --- Check 10: MemPalace status ---
MEMPALACE_DIR="$VAULT_DIR/mempalace"
if [ -d "$MEMPALACE_DIR" ]; then
  ROOMS_CONTENT=$(find "$MEMPALACE_DIR/rooms" -type f 2>/dev/null | wc -l | tr -d ' ')
  DRAWERS_CONTENT=$(find "$MEMPALACE_DIR/drawers" -type f 2>/dev/null | wc -l | tr -d ' ')
  if [ "$ROOMS_CONTENT" -eq 0 ] && [ "$DRAWERS_CONTENT" -eq 0 ]; then
    log_warn "MemPalace deep archive" "Directory structure exists but rooms/drawers are EMPTY — not yet operational"
  else
    log_pass "MemPalace has content ($ROOMS_CONTENT room files, $DRAWERS_CONTENT drawer files)"
  fi
else
  log_warn "MemPalace" "Directory not found — claimed as partial/skeleton"
fi

# --- Check 11: Graph database ---
OLD_GRAPH="$PROJECT_DIR/vector_memory/memory_graph.json"
if [ -f "$OLD_GRAPH" ]; then
  log_warn "Graph DB" "Old NetworkX graph exists but is DEPRECATED and disconnected from active system"
else
  log_warn "Graph DB" "No graph database exists in current system"
fi

# --- Check 12: Key workspace files ---
for f in AGENTS.md SOUL.md IDENTITY.md USER.md TOOLS.md; do
  if [ -f "$PROJECT_DIR/$f" ]; then
    log_pass "$f exists"
  else
    log_fail "$f" "Missing from workspace root"
  fi
done

# --- Check 13: Git is clean ---
if git -C "$PROJECT_DIR" diff --quiet 2>/dev/null && git -C "$PROJECT_DIR" diff --cached --quiet 2>/dev/null; then
  log_pass "Git working tree clean"
else
  log_warn "Git working tree" "Uncommitted changes present"
fi

# --- Summary ---
echo "" >&2
echo "=== Summary ===" >&2
echo "  Pass: $PASS_COUNT" >&2
echo "  Fail: $FAIL_COUNT" >&2
echo "  Warn: $WARN_COUNT" >&2
echo "" >&2

if [ "$FAIL_COUNT" -gt 0 ]; then
  echo "⚠️  $FAIL_COUNT verification failure(s) detected!" >&2
  echo "" >&2
  echo "Failures:" >&2
  for r in "${RESULTS[@]}"; do
    if [[ "$r" == FAIL* ]]; then
      echo "  $r" >&2
    fi
  done
fi

# --- JSON output ---
if $JSON_MODE; then
  echo "{"
  echo "  \"timestamp\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\","
  echo "  \"pass\": $PASS_COUNT,"
  echo "  \"fail\": $FAIL_COUNT,"
  echo "  \"warn\": $WARN_COUNT,"
  echo "  \"results\": ["
  FIRST=true
  for r in "${RESULTS[@]}"; do
    STATUS=$(echo "$r" | cut -d: -f1 | tr '[:upper:]' '[:lower:]')
    MSG=$(echo "$r" | cut -d' ' -f2- | sed 's/"/\\"/g')
    if $FIRST; then FIRST=false; else echo ","; fi
    printf '    {"status": "%s", "message": "%s"}' "$STATUS" "$MSG"
  done
  echo ""
  echo "  ]"
  echo "}"
fi

if [ "$FAIL_COUNT" -gt 0 ]; then
  exit 1
fi
exit 0
