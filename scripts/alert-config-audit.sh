#!/bin/bash
# alert-config-audit.sh - Daily config drift detection for OpenClaw
set -uo pipefail

BASELINE_DIR="$HOME/clawd/config/baselines"
mkdir -p "$BASELINE_DIR"
ALERT=""
CHANGES=0

# === 1. OpenClaw config hash ===
OC_CONFIG="$HOME/.openclaw/openclaw.json"
if [ -f "$OC_CONFIG" ]; then
  CURRENT_HASH=$(shasum -a 256 "$OC_CONFIG" | awk '{print $1}')
  BASELINE_FILE="$BASELINE_DIR/openclaw-config-hash.txt"
  if [ -f "$BASELINE_FILE" ]; then
    SAVED_HASH=$(cat "$BASELINE_FILE")
    if [ "$CURRENT_HASH" != "$SAVED_HASH" ]; then
      ALERT+="🔧 openclaw.json has changed since last baseline!\n"
      ALERT+=" Previous: ${SAVED_HASH:0:12}...\n"
      ALERT+=" Current: ${CURRENT_HASH:0:12}...\n"
      ((CHANGES++))
    fi
  fi
  echo "$CURRENT_HASH" > "$BASELINE_FILE"
fi

# === 2. Secret files integrity ===
SECRETS_DIR="$HOME/.secrets/clawd"
if [ -d "$SECRETS_DIR" ]; then
  CURRENT_MANIFEST=$(find "$SECRETS_DIR" -type f -not -name "write-secret.sh" \
    -not -name "README.md" 2>/dev/null | sort | while read -r f; do
    perms=$(stat -f '%Lp' "$f" 2>/dev/null)
    flags=$(ls -lO "$f" 2>/dev/null | awk '{print $5}')
    hash=$(shasum -a 256 "$f" 2>/dev/null | awk '{print $1}')
    echo "$(basename "$f")|$perms|$flags|${hash:0:16}"
  done)
  BASELINE_FILE="$BASELINE_DIR/secrets-manifest.txt"
  if [ -f "$BASELINE_FILE" ]; then
    SAVED_MANIFEST=$(cat "$BASELINE_FILE")
    if [ "$CURRENT_MANIFEST" != "$SAVED_MANIFEST" ]; then
      ALERT+="🔐 Secret files changed since last baseline\n"
      ((CHANGES++))
    fi
  fi
  echo "$CURRENT_MANIFEST" > "$BASELINE_FILE"
fi

# === 3. Listening ports snapshot ===
CURRENT_PORTS=$(lsof -nP -iTCP -sTCP:LISTEN 2>/dev/null | awk 'NR>1{print $1,$9}' | sort -u)
BASELINE_FILE="$BASELINE_DIR/listening-ports.txt"
if [ -f "$BASELINE_FILE" ]; then
  SAVED_PORTS=$(cat "$BASELINE_FILE")
  if [ "$CURRENT_PORTS" != "$SAVED_PORTS" ]; then
    NEW_PORTS=$(diff <(echo "$SAVED_PORTS") <(echo "$CURRENT_PORTS") | grep "^>" | sed 's/^> //' || true)
    if [ -n "$NEW_PORTS" ]; then
      ALERT+="🌐 New listening ports detected:\n"
      echo "$NEW_PORTS" | while read -r line; do
        ALERT+=" + $line\n"
      done
      ((CHANGES++))
    fi
  fi
fi
echo "$CURRENT_PORTS" > "$BASELINE_FILE"

# === 4. SSH key permissions ===
for keyfile in ~/.ssh/id_* ~/.ssh/*_key 2>/dev/null; do
  [ -f "$keyfile" ] || continue
  PERMS=$(stat -f '%Lp' "$keyfile" 2>/dev/null)
  if [ "$PERMS" != "600" ]; then
    ALERT+="🔑 SSH key $(basename "$keyfile") has wrong permissions: $PERMS (should be 600)\n"
    ((CHANGES++))
  fi
done

# === 5. OpenClaw security audit ===
CRITICAL_COUNT=$(openclaw security audit --json 2>/dev/null | python3 -c \
  "import json,sys; d=json.load(sys.stdin); print(d.get('summary',{}).get('critical',0))" \
  2>/dev/null || echo 0)
if [ "$CRITICAL_COUNT" -gt 0 ]; then
  ALERT+="🔴 OpenClaw audit: ${CRITICAL_COUNT} critical issue(s)\n"
  ((CHANGES++))
fi

# === 6. macOS firewall status ===
FW_STATE=$(/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate 2>/dev/null \
  | grep -c "enabled" || echo 0)
if [ "$FW_STATE" -eq 0 ]; then
  ALERT+="🔥 macOS Firewall is DISABLED!\n"
  ((CHANGES++))
fi

# === 7. Workspace size ===
WS_SIZE_KB=$(du -sk ~/clawd 2>/dev/null | awk '{print $1}' || echo 0)
if [ "$WS_SIZE_KB" -gt 2097152 ]; then
  WS_SIZE_HUMAN=$(du -sh ~/clawd 2>/dev/null | awk '{print $1}')
  ALERT+="📦 Workspace bloated: ${WS_SIZE_HUMAN}\n"
  ((CHANGES++))
fi

# === Output ===
if [ -n "$ALERT" ]; then
  echo -e "🔍 Config Audit - ${CHANGES} change(s) detected:\n$ALERT"
  exit 1
else
  exit 0
fi
