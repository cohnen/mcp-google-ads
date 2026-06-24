#!/usr/bin/env python3
"""
scan-projects.py — Discover all projects and rebuild the routing table in tasks.md
Run daily via cron, or manually when projects change.
Usage: python3 /Users/clawdbot/clawd/scripts/scan-projects.py
"""

import os, re
from datetime import datetime, timezone

BUSINESSES = "/Users/clawdbot/clawd/businesses"
TASKS_FILE = "/Users/clawdbot/clawd/tasks.md"

def scan():
    projects = []
    for root, dirs, files in os.walk(BUSINESSES):
        if "evergreen.md" in files:
            rel = os.path.relpath(root, os.path.dirname(BUSINESSES))
            parts = rel.split(os.sep)

            if len(parts) == 2:
                business, project = parts[1], "—"
            elif len(parts) == 3:
                business, project = parts[1], parts[2]
            elif len(parts) >= 4:
                business = f"{parts[1]} / {parts[2]}"
                project = parts[3]
            else:
                business, project = rel, "—"

            tasks_path = os.path.join(root, "tasks.md")
            tasks_rel = f"{rel}/tasks.md" if os.path.exists(tasks_path) else "—"

            status = "active"
            if os.path.exists(tasks_path):
                with open(tasks_path, "r") as f:
                    content = f.read()
                pending = len(re.findall(r"⏳ pending|in_progress", content))
                done = len(re.findall(r"✅ done", content))
                if pending == 0 and done > 0:
                    status = "complete"
                elif done > 0:
                    status = "in_progress"

            projects.append({
                "business": business,
                "project": project,
                "evergreen": f"{rel}/evergreen.md",
                "tasks": tasks_rel,
                "status": status,
            })

    # Unique top-level businesses
    businesses_seen = []
    for p in projects:
        b = p["business"].split(" / ")[0]
        if b not in businesses_seen:
            businesses_seen.append(b)

    # Preserve standalone tasks from existing file
    standalone = "- [ ] (none yet — add cross-project tasks here)"
    if os.path.exists(TASKS_FILE):
        with open(TASKS_FILE, "r") as f:
            old = f.read()
        m = re.search(r"## Standalone Tasks\n(.*?)(?=\n## |\Z)", old, re.DOTALL)
        if m and m.group(1).strip() and "none yet" not in m.group(1):
            standalone = m.group(1).rstrip()

    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        "# Task Router",
        "",
        f"> **Auto-scanned**: {now}",
        "> **Purpose**: Cross-project rollup + routing. Read on startup to know what's active.",
        "> **Protocol**: Pick business → pick project → load its evergreen.md + tasks.md",
        "> **Rescan**: Run `python3 /Users/clawdbot/clawd/scripts/scan-projects.py`",
        "",
        "## Active Projects",
        "",
        "| # | Business | Project | Evergreen | Tasks | Status |",
        "|---|----------|---------|-----------|-------|--------|",
    ]

    for i, p in enumerate(projects, 1):
        lines.append(
            f"| {i} | {p['business']} | {p['project']} | "
            f"`{p['evergreen']}` | `{p['tasks']}` | {p['status']} |"
        )

    lines.extend([
        "",
        "## Standalone Tasks",
        "",
        standalone,
        "",
        "## Routing Protocol",
        "",
        "1. On startup, read this file",
        "2. If the user's first message doesn't match a project, offer Discord buttons",
        "3. User picks business → offer project buttons → load evergreen.md + tasks.md",
        "4. Work from the project tasks.md as your checklist for the session",
        "5. Update project tasks.md on completion, mirror active task here",
        "6. Standalone tasks (no project) go directly in the Standalone Tasks section above",
        "",
        "## Discord Button Menu",
        "",
        "**Businesses (first click):**",
    ])

    for b in businesses_seen:
        biz_projects = [p for p in projects if p["business"].startswith(b)]
        if len(biz_projects) == 1 and biz_projects[0]["project"] == "—":
            lines.append(f"- `{b}` → loads evergreen directly")
        else:
            projs = ", ".join(p["project"] for p in biz_projects if p["project"] != "—")
            lines.append(f"- `{b}` → projects: {projs}")

    with open(TASKS_FILE, "w") as f:
        f.write("\n".join(lines) + "\n")

    print(f"Scanned {len(projects)} projects across {len(businesses_seen)} businesses → {TASKS_FILE}")

if __name__ == "__main__":
    scan()
