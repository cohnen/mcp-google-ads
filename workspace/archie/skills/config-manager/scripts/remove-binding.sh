#!/bin/bash
# Config Manager - Remove an agent binding by agent/channel/peer
set -euo pipefail

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"
SCRIPT_DIR="/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts"

if [ $# -lt 3 ]; then
  echo "Usage: $0 <agent-id> <channel> <peer-id> [guild-id]"
  echo "Example: $0 muse-smm discord 1473666004570607777 1109630805409529916"
  exit 1
fi

AGENT_ID="$1"
CHANNEL="$2"
PEER_ID="$3"
GUILD_ID="${4:-}"

"$SCRIPT_DIR/backup.sh" || exit 1

python3 <<PY
import json
from pathlib import Path

config_path = Path("$CONFIG_FILE")
config = json.loads(config_path.read_text())
bindings = config.setdefault('bindings', [])

before = len(bindings)
new_bindings = []
removed = []
for b in bindings:
    m = b.get('match', {})
    peer = m.get('peer', {}) if isinstance(m, dict) else {}
    matches = (
        b.get('agentId') == "$AGENT_ID" and
        m.get('channel') == "$CHANNEL" and
        peer.get('id') == "$PEER_ID" and
        (not "$GUILD_ID" or m.get('guildId') == "$GUILD_ID")
    )
    if matches:
        removed.append(b)
    else:
        new_bindings.append(b)

if not removed:
    print("No matching binding found; no change made")
else:
    config['bindings'] = new_bindings
    config_path.write_text(json.dumps(config, indent=2) + "\n")
    print(f"Removed {len(removed)} binding(s) for $AGENT_ID on $CHANNEL:$PEER_ID")
PY
