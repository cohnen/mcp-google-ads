#!/bin/bash
# Config Manager - Add Agent Binding

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"

# Check arguments
if [ $# -lt 4 ]; then
    echo "Usage: $0 <agent-id> <binding-name-ignored> <channel> <peer-id> [guild-id]"
    echo "Example: $0 teyoapa teyoapa-discord discord 1468810228324892824 1109630805409529916"
    exit 1
fi

AGENT_ID="$1"
BINDING_NAME="$2" # kept for backward compatibility; not written to config
CHANNEL="$3"
PEER_ID="$4"
GUILD_ID="$5"

# Backup first
/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts/backup.sh || exit 1

# Use python for safe JSON manipulation
python3 << EOF
import json
import sys
from pathlib import Path

config_path = Path("$CONFIG_FILE")
config = json.loads(config_path.read_text())

# Ensure bindings array exists
config.setdefault("bindings", [])

# Check if agent exists
agent_found = any(agent.get("id") == "$AGENT_ID" for agent in config.get("agents", {}).get("list", []))
if not agent_found:
    print(f"WARNING: Agent '$AGENT_ID' not found in agents.list, but adding binding anyway.")

# Create the binding object
new_binding = {
    "agentId": "$AGENT_ID",
    "match": {
        "channel": "$CHANNEL"
    }
}

if "$CHANNEL" == "discord":
    new_binding["match"]["peer"] = {
        "kind": "channel",
        "id": "$PEER_ID"
    }
    if "$GUILD_ID":
        new_binding["match"]["guildId"] = "$GUILD_ID"
elif "$CHANNEL" == "whatsapp":
    new_binding["match"]["peer"] = {
        "kind": "group",
        "id": "$PEER_ID"
    }
else:
    print(f"ERROR: Unsupported channel '$CHANNEL'")
    sys.exit(1)

# Skip duplicate exact bindings
for binding in config["bindings"]:
    if (
        binding.get("agentId") == new_binding.get("agentId") and
        binding.get("match") == new_binding.get("match")
    ):
        print(f"Binding already exists for $AGENT_ID on $CHANNEL:$PEER_ID")
        duplicate = True
        break
else:
    duplicate = False
    config["bindings"].append(new_binding)
    print(f"Added $CHANNEL binding for $AGENT_ID (peer: $PEER_ID)")

# If Discord is in allowlist mode, automatically allowlist the bound channel too
if "$CHANNEL" == "discord" and "$GUILD_ID":
    discord = config.setdefault("channels", {}).setdefault("discord", {})
    group_policy = discord.get("groupPolicy")
    if group_policy == "allowlist":
        guild = discord.setdefault("guilds", {}).setdefault("$GUILD_ID", {})
        channels = guild.setdefault("channels", {})
        entry = channels.get("$PEER_ID", {})
        entry["allow"] = True
        entry.setdefault("requireMention", False)
        channels["$PEER_ID"] = entry
        print(f"Auto-allowlisted Discord channel $PEER_ID in guild $GUILD_ID")

config_path.write_text(json.dumps(config, indent=2) + "\n")
EOF

echo ""
echo "Restart gateway to apply changes: openclaw gateway restart"
