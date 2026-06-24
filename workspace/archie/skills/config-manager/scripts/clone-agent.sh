#!/bin/bash
# Config Manager - Clone an existing agent into a new agent entry
set -euo pipefail

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"
SCRIPT_DIR="/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts"

if [ $# -lt 4 ]; then
  echo "Usage: $0 <source-agent-id> <new-agent-id> <new-name> <new-workspace>"
  echo "Example: $0 muse-smm buzz-smm Buzz /Users/clawdbot/clawd/workspace/buzz-smm"
  exit 1
fi

SOURCE_ID="$1"
NEW_ID="$2"
NEW_NAME="$3"
NEW_WORKSPACE="$4"

"$SCRIPT_DIR/backup.sh" || exit 1

python3 <<PY
import json
from pathlib import Path

config_path = Path("$CONFIG_FILE")
config = json.loads(config_path.read_text())
agents = config.setdefault('agents', {}).setdefault('list', [])

source = next((a for a in agents if a.get('id') == "$SOURCE_ID"), None)
if not source:
    raise SystemExit("ERROR: source agent '$SOURCE_ID' not found")

if any(a.get('id') == "$NEW_ID" for a in agents):
    raise SystemExit("ERROR: target agent '$NEW_ID' already exists")

clone = json.loads(json.dumps(source))
clone['id'] = "$NEW_ID"
clone['name'] = "$NEW_NAME"
clone['workspace'] = "$NEW_WORKSPACE"
identity = clone.setdefault('identity', {})
identity['name'] = "$NEW_NAME"

agents.append(clone)
config_path.write_text(json.dumps(config, indent=2) + "\n")
print(f"Cloned agent '$SOURCE_ID' -> '$NEW_ID'")
PY
