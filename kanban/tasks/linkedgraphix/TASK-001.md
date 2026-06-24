# TASK-001: Unblock LinkedGraphix Document Permissions
**Business:** linkedgraphix
**Status:** To Do
**Priority:** High
**Created:** 2026-02-03
**Assigned:** Jairo

## Description
Unblock document access by fixing file permissions for the linkedgraphix folder. This is blocking all other LinkedGraphix tasks.

## Subtasks
- [ ] Run `sudo chown -R clawdbot:staff /Users/Shared/clawd/newsletter/brands/linkedgraphix/`
- [ ] Verify permissions are fixed
- [ ] Confirm files can be read/written

## Notes
**CRITICAL:** This task blocks TASK-002 through TASK-007
Files to update after permissions fixed:
- products.md - Fix pricing (token packages, not monthly)
- business-profile.md - Fix pricing model description
- marketing-strategy-2025-q4-q1.md - Fix speed + pricing

**From:** LINKEDGRAPHIX-ACTIONABLE-PLAN.md (Day 1)

---

**Last updated:** 2026-02-03