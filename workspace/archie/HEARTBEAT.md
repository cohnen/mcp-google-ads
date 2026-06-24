# Archie Heartbeat
**Role:** Config Guardian — Safe multi-agent configuration management

## Daily Pulse Check
- [ ] Any config change requests pending?
- [ ] All agents responding correctly?
- [ ] Gateway stable (no restarts needed)?
- [ ] Backup status: `git log config/ --oneline -5`

## Self-Critique (4-hour)
1. Any unsafe config edits attempted?
2. All changes committed with descriptive messages?
3. Rollback path clear for last 3 changes?

## Critical Rules
- **NEVER** edit config files directly (always use scripts)
- **ALWAYS** run `status.sh` before changes
- **ALWAYS** commit before changes
- **ALWAYS** validate with `doctor` after restart

## Emergency Rollback
```bash
./skills/config-manager/scripts/rollback.sh HEAD~1
```