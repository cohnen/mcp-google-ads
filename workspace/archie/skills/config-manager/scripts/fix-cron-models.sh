#!/bin/bash
# Config Manager - Set explicit cheap models for cron/heartbeat jobs
set -euo pipefail

JOBS_FILE="/Users/clawdbot/.openclaw/cron/jobs.json"
BACKUP_DIR="/Users/clawdbot/.openclaw/cron/backups"

if [ ! -f "$JOBS_FILE" ]; then
  echo "ERROR: jobs file not found: $JOBS_FILE"
  exit 1
fi

mkdir -p "$BACKUP_DIR"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
cp "$JOBS_FILE" "$BACKUP_DIR/jobs.json.model-fix.$TIMESTAMP"
echo "Backup created: $BACKUP_DIR/jobs.json.model-fix.$TIMESTAMP"

python3 <<'PY'
import json, time
from pathlib import Path

jobs_path = Path('/Users/clawdbot/.openclaw/cron/jobs.json')
obj = json.loads(jobs_path.read_text())
if not isinstance(obj, dict) or not isinstance(obj.get('jobs'), list):
    raise SystemExit('ERROR: cron/jobs.json has unexpected shape')

CHEAP = 'google/gemini-2.0-flash-lite'
CHIEF = 'google/gemini-2.5-flash'
CHIEF_ID = '34bc5273-e9f6-40ab-b705-6e83f891487a'
EXCLUDE_NAMES = {
    'Nightly Clawd Backup',
    'QMD Embed Index Refresh',
    'nomadix-reminder-20260309-1730',
}
now = int(time.time() * 1000)
changed = []

for job in obj['jobs']:
    jid = job.get('id')
    name = job.get('name') or ''
    schedule = job.get('schedule') or {}
    if not schedule:
        continue
    if name in EXCLUDE_NAMES:
        continue
    target = None
    if jid == CHIEF_ID:
        target = CHIEF
    elif schedule.get('kind') in {'cron', 'every'}:
        target = CHEAP
    elif 'Heartbeat' in name:
        target = CHEAP
    if not target:
        continue

    old_top = job.get('model')
    old_payload = (job.get('payload') or {}).get('model')
    any_change = False

    if old_top != target:
        job['model'] = target
        any_change = True

    payload = job.get('payload')
    if isinstance(payload, dict) and payload.get('kind') == 'agentTurn':
        if payload.get('model') != target:
            payload['model'] = target
            any_change = True

    if any_change:
        job['updatedAtMs'] = now
        changed.append((jid, name, old_top, old_payload, target))

jobs_path.write_text(json.dumps(obj, indent=2) + '\n')
print('Patched cron models:')
for jid, name, old_top, old_payload, target in changed:
    print(f'- {name} ({jid}): top={old_top!r}, payload={old_payload!r} -> {target!r}')
PY

echo "Validation: parsing updated jobs.json"
python3 <<'PY'
import json
from pathlib import Path
obj = json.loads(Path('/Users/clawdbot/.openclaw/cron/jobs.json').read_text())
assert isinstance(obj, dict) and isinstance(obj.get('jobs'), list)
print(f"OK: {len(obj['jobs'])} cron jobs parsed")
PY
