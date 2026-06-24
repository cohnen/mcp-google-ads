# TASK-P001: Fix QMD Tool Wrapper
**Business:** personal
**Status:** To Do
**Priority:** Medium
**Created:** 2026-02-03
**Assigned:** clawd

## Description
The qmd tool wrapper is broken. Backend works via `exec` using `~/.bun/bin/qmd` but the tool wrapper needs a gateway fix.

## Subtasks
- [ ] Diagnose qmd wrapper issue
- [ ] Fix tool wrapper code
- [ ] Test qmd tool wrapper functionality
- [ ] Document fix in memory

## Notes
**From:** WORK-TASKS.md
**Status:** Backend verified via exec, tool wrapper broken
**Workaround:** Use `~/.bun/bin/qmd` via exec for now

---

**Last updated:** 2026-02-03