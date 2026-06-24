#!/bin/bash
# Config Manager - Allow a Discord channel in the channel allowlist

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"

if [ $# -lt 1 ]; then
    echo "Usage: $0 <channel-id> [guild-id]"
    echo "Example: $0 1479303945380696305 1109630805409529916"
    exit 1
fi

CHANNEL_ID="$1"
GUILD_ID="${2:-1109630805409529916}"

# Backup first
/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts/backup.sh || exit 1

python3 << EOF
import json
from pathlib import Path

config_path = Path("$CONFIG_FILE")
config = json.loads(config_path.read_text())

discord = config.setdefault("channels", {}).setdefault("discord", {})
guilds = discord.setdefault("guilds", {})
guild = guilds.setdefault("$GUILD_ID", {})
channels = guild.setdefault("channels", {})
entry = channels.get("$CHANNEL_ID", {})
entry["allow"] = True
entry.setdefault("requireMention", False)
channels["$CHANNEL_ID"] = entry

config_path.write_text(json.dumps(config, indent=2) + "\n")
print(f"Allowed Discord channel $CHANNEL_ID in guild $GUILD_ID")
EOF
