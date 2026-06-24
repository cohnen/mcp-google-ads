#!/bin/bash
# Config Manager - Fix missing Discord delivery targets for heartbeat cron jobs
set -euo pipefail

JOBS_FILE="/Users/clawdbot/.openclaw/cron/jobs.json"
BACKUP_DIR="/Users/clawdbot/.openclaw/cron/backups"

if [ ! -f "$JOBS_FILE" ]; then
  echo "ERROR: jobs file not found: $JOBS_FILE"
  exit 1
fi

mkdir -p "$BACKUP_DIR"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
cp "$JOBS_FILE" "$BACKUP_DIR/jobs.json.bak.$TIMESTAMP"
echo "Backup created: $BACKUP_DIR/jobs.json.bak.$TIMESTAMP"

python3 <<'PY'
import json
import time
from pathlib import Path

jobs_path = Path('/Users/clawdbot/.openclaw/cron/jobs.json')
obj = json.loads(jobs_path.read_text())

if not isinstance(obj, dict) or not isinstance(obj.get('jobs'), list):
    raise SystemExit('ERROR: cron/jobs.json has unexpected shape; expected {"jobs": [...]}')

# Intended Discord destinations, normalized to required channel:<id> form
TARGETS = {
    'AIwithJai CEO Heartbeat': 'channel:1468740111528362034',
    'Archie Heartbeat': 'channel:1472707282780426300',
    'Muse SMM Heartbeat': 'channel:1473666004570607777',
    'Nomadix PO Heartbeat': 'channel:1473493405626532036',
    'Nomadixgear Project Heartbeat': 'channel:1112515853792059462',
    'Teyoapa Heartbeat': 'channel:1468810228324892824',
    'Zoho Books Heartbeat': 'channel:1472942128673063104',
}

changed = []
missing = []
now = int(time.time() * 1000)

for job in obj['jobs']:
    name = job.get('name')
    if name not in TARGETS:
        continue
    delivery = job.setdefault('delivery', {})
    if delivery.get('mode') != 'announce' or delivery.get('channel') != 'discord':
        missing.append(f'{name} (unexpected delivery shape: {delivery})')
        continue
    target = TARGETS[name]
    old_to = delivery.get('to')
    if old_to != target:
        delivery['to'] = target
        job['updatedAtMs'] = now
        changed.append((name, old_to, target))

jobs_path.write_text(json.dumps(obj, indent=2) + '\n')

print('Patched jobs:')
for name, old_to, new_to in changed:
    print(f'- {name}: {old_to!r} -> {new_to!r}')

if missing:
    print('Warnings:')
    for item in missing:
        print(f'- {item}')
PY

echo "Validation: parsing updated jobs.json"
python3 - <<'PY'
import json
from pathlib import Path
obj = json.loads(Path('/Users/clawdbot/.openclaw/cron/jobs.json').read_text())
assert isinstance(obj, dict) and isinstance(obj.get('jobs'), list)
print(f"OK: {len(obj['jobs'])} cron jobs parsed")
PY
