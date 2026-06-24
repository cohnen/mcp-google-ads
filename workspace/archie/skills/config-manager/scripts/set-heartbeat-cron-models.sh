#!/bin/bash
# Config Manager - Set heartbeat and cron agent-turn models
set -euo pipefail

CONFIG_FILE="/Users/clawdbot/.openclaw/openclaw.json"
JOBS_FILE="/Users/clawdbot/.openclaw/cron/jobs.json"
BACKUP_DIR="/Users/clawdbot/.openclaw/cron/backups"

if [ ! -f "$CONFIG_FILE" ]; then
  echo "ERROR: config file not found: $CONFIG_FILE"
  exit 1
fi

mkdir -p "$BACKUP_DIR"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
cp "$CONFIG_FILE" "$BACKUP_DIR/openclaw.json.heartbeat-cron-models.$TIMESTAMP"
if [ -f "$JOBS_FILE" ]; then
  cp "$JOBS_FILE" "$BACKUP_DIR/jobs.json.heartbeat-cron-models.$TIMESTAMP"
fi

echo "Backups created in $BACKUP_DIR"

python3 <<'PY'
import json, time
from pathlib import Path

CONFIG = Path('/Users/clawdbot/.openclaw/openclaw.json')
JOBS = Path('/Users/clawdbot/.openclaw/cron/jobs.json')
TARGET = 'google/gemini-2.5-flash'
now = int(time.time() * 1000)

cfg = json.loads(CONFIG.read_text())
heartbeat = cfg.setdefault('agents', {}).setdefault('defaults', {}).setdefault('heartbeat', {})
old_hb = heartbeat.get('model')
heartbeat['model'] = TARGET
CONFIG.write_text(json.dumps(cfg, indent=2) + '\n')
print(f'Heartbeat default: {old_hb!r} -> {TARGET!r}')

changed = []
if JOBS.exists():
    jobs = json.loads(JOBS.read_text())
    if not isinstance(jobs, list):
        raise SystemExit('ERROR: cron/jobs.json has unexpected shape; expected top-level array')
    for job in jobs:
        payload = job.get('payload')
        if not isinstance(payload, dict):
            continue
        if payload.get('kind') != 'agentTurn':
            continue
        old = payload.get('model')
        if old != TARGET:
            payload['model'] = TARGET
            job['updatedAtMs'] = now
            changed.append((job.get('id'), job.get('name'), old, TARGET))
    JOBS.write_text(json.dumps(jobs, indent=2) + '\n')

print(f'Cron agent-turn jobs changed: {len(changed)}')
for jid, name, old, new in changed:
    print(f'- {name} ({jid}): {old!r} -> {new!r}')
PY

echo "Validation: parsing updated files"
python3 <<'PY'
import json
from pathlib import Path
cfg = json.loads(Path('/Users/clawdbot/.openclaw/openclaw.json').read_text())
print('OK openclaw heartbeat model =', cfg['agents']['defaults']['heartbeat']['model'])
jobs_path = Path('/Users/clawdbot/.openclaw/cron/jobs.json')
if jobs_path.exists():
    jobs = json.loads(jobs_path.read_text())
    assert isinstance(jobs, list)
    print('OK cron jobs parsed =', len(jobs))
PY
