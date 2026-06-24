# Kanban System
Simple markdown-based task tracking for Clawver, organized by workspace (personal and businesses).

## Board Structure
- `board.md` — Main Kanban board, organized by workspace
- `tasks/{workspace}/` — Individual task files, grouped by workspace
- `archives.md` — Completed task history

## Workspaces

### Personal Workspace
- **Purpose:** Personal tasks, learning, system improvements, experiments
- **Folder:** `tasks/personal/`

### Business Workspaces
Tasks are organized by the following businesses:

ai.withjai
braindump-guru
enchantents
health.withjai
linkedgraphix
madamgroovy.com
natureshares.lat
nomadixgear.com
tektiqua.com
teyoapa.com
thegptshop
thegptshop.online
vibecodeacade.my
voxcoach.online
withjai-weekly
xelite.one

## Task Template
Each task in `tasks/{business}/` follows this format:

```markdown

# TASK-001: Task Name
**Business:** [business-name]
**Status:** To Do | In Progress | Done
**Priority:** High | Medium | Low
**Created:** 2026-02-03
**Assigned:** [agent/person]

## Description
What this task is about.

## Subtasks
- [ ] First step
- [ ] Second step
- [ ] Third step

## Notes
Any additional context or notes.

---

**Last updated:** 2026-02-03
```

## Usage
**Add a task:**
- Personal: "Add personal task: [description]" or "Add task: [description]" (defaults to personal)
- Business: "Add task to [business]: [description]"
- Example: "Add task to linkedgraphix: Create weekly content calendar"
- Example: "Add personal task: Learn Rust"

**Update task:**
- "Update TASK-001: [status change/note]"
- Example: "Update TASK-001: Mark as in progress"

**View board:**
- "Show the board"
- "What's on the Kanban for [business]?"

**Complete task:**
- "Mark TASK-001 as done"

**View tasks for a business:**
- "Show tasks for linkedgraphix"
- "What's pending for nomadixgear.com?"

## How Clawver Uses It
- Automatically creates task IDs (TASK-001, TASK-002, etc.) - global across all businesses
- Organizes tasks by business in subdirectories
- Updates board.md when tasks change status
- Moves completed tasks to archives.md periodically
- Can reference tasks in conversations across businesses