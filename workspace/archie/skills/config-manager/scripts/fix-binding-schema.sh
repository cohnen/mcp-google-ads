#!/bin/bash
# Config Manager - Remove unsupported keys from bindings[]
set -euo pipefail

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"
SCRIPT_DIR="/Users/clawdbot/clawd/workspace/archie/skills/config-manager/scripts"

"$SCRIPT_DIR/backup.sh" || exit 1

python3 <<'PY'
import json
from pathlib import Path

config_path = Path('/Users/clawdbot/.openclaw/openclaw.json')
config = json.loads(config_path.read_text())
changed = []
for i, binding in enumerate(config.get('bindings', [])):
    if 'name' in binding:
        old = binding.pop('name')
        changed.append((i, old, binding.get('agentId')))

config_path.write_text(json.dumps(config, indent=2) + '\n')
if changed:
    print('Removed unsupported binding keys:')
    for i, old, agent in changed:
        print(f'- bindings[{i}] name={old!r} agentId={agent!r}')
else:
    print('No binding schema fixes needed')
PY
