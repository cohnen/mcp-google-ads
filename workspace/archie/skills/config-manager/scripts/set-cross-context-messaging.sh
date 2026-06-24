#!/bin/bash
# Config Manager - Enable cross-context cross-provider messaging
set -euo pipefail

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"
SCRIPT_DIR="/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts"

"$SCRIPT_DIR/backup.sh" || exit 1

python3 <<'PY'
import json
from pathlib import Path

config_path = Path('/Users/clawdbot/.openclaw/openclaw.json')
config = json.loads(config_path.read_text())

message = config.setdefault('tools', {}).setdefault('message', {})
message['allowCrossContextSend'] = True
cross = message.setdefault('crossContext', {})
cross['allowAcrossProviders'] = True
cross.setdefault('allowWithinProvider', True)
marker = cross.setdefault('marker', {})
marker.setdefault('enabled', True)
marker.setdefault('prefix', '[from {channel}] ')

config_path.write_text(json.dumps(config, indent=2) + '\n')
print('Enabled tools.message.allowCrossContextSend = true')
print('Enabled tools.message.crossContext.allowAcrossProviders = true')
PY
