#!/bin/bash
# Config Manager - Update Agent Model

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"

# Check arguments
if [ $# -lt 2 ]; then
    echo "Usage: $0 <agent-id> <primary-model> [fallback1] [fallback2]..."
    echo "Example: $0 zoho-books-receipts opencodezen/big-pickle opencodezen/glm-5-free"
    exit 1
fi

AGENT_ID="$1"
PRIMARY_MODEL="$2"
shift 2
FALLBACKS="$@"

# Validate model exists in config
if ! grep -q "\"$PRIMARY_MODEL\"" "$CONFIG_FILE"; then
    echo "ERROR: Model '$PRIMARY_MODEL' not found in config"
    echo "Available models:"
    grep -oP '"[^"]+":\s*{\s*"alias"' "$CONFIG_FILE" | head -20
    exit 1
fi

# Backup first
/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts/backup.sh

# Use python for safe JSON manipulation
python3 << EOF
import json

with open("$CONFIG_FILE", "r") as f:
    config = json.load(f)

# Find the agent
found = False
for agent in config.get("agents", {}).get("list", []):
    if agent.get("id") == "$AGENT_ID":
        agent["model"] = {
            "primary": "$PRIMARY_MODEL"
        }
        if "$FALLBACKS":
            agent["model"]["fallbacks"] = "$FALLBACKS".split()
        found = True
        break

if not found:
    print(f"ERROR: Agent '$AGENT_ID' not found")
    exit(1)

with open("$CONFIG_FILE", "w") as f:
    json.dump(config, f, indent=2)

print(f"Updated $AGENT_ID model to $PRIMARY_MODEL")
EOF

echo ""
echo "Restart gateway to apply changes: pkill -f openclaw-gateway && cd /Users/clawdbot/openclaw-install && openclaw gateway &"
