# OpenClaw Agent Calibration Framework
**Reference:** Eric Siu's Calibration Loops
**Goal:** Shift human role from bottleneck (doing/approving everything) to auditor (managing exceptions and scaling strategy).

## The 4-Tier Autonomy Path

### Level 1: Supervised (The Baseline)
**Characteristics:**
- Agent drafts work but cannot send/commit without explicit human approval.
- High token usage as agent explains its reasoning to the human.
- **Tools:** `read`, `web_search`, `write` (to drafts folder).
- **Current Examples:** `aiwithjai-ceo` drafting AEO content, `nomadixgear-project` drafting emails.
- **Transition Trigger:** 5 consecutive approvals with zero human edits.

### Level 2: Semi-Supervised (Exception Management)
- Agent executes routine tasks automatically but pauses for specific "edge case" triggers.
- Human only reviews the exceptions.
- **Tools:** `exec` (safe scripts), `message` (internal channels only).
- **Current Examples:** `zoho-books-receipts` processing standard receipts but flagging high-value or unrecognized vendors.
- **Transition Trigger:** Exception rate drops below 5%, and false positives are eliminated.

### Level 3: Autonomous (Review-Based)
- Agent executes end-to-end tasks and sends a daily/weekly summary report of actions taken.
- Human role is purely audit/review post-execution.
- **Tools:** Full toolset allowed for the agent's domain (e.g., direct posting, sending emails).
- **Current Examples:** `muse-smm` (goal state for standard social posts).
- **Transition Trigger:** Consistent ROI/KPI delivery without intervention for 30 days.

### Level 4: Self-Optimizing (Strategic)
- Agent not only executes but adjusts its own parameters, system prompts, or sub-agents based on performance data.
- **Tools:** `sessions_spawn` (creating its own sub-agents), `config-manager` access (via Archie).
- **Current Examples:** None currently. Future state for `chief-of-staff` routing optimization.

## Implementation Steps for OpenClaw
1. **Define the Test:** Create a clear Definition of Done (DoD) for each agent's core task.
2. **Track the Score:** Implement a simple pass/fail metric in `memory/active-tasks.md` for drafted work.
3. **Graduate the Agent:** Once the metric hits the threshold (e.g., 5 perfect drafts), update `openclaw.json` or `config/agents/*.json` to grant the agent `message` (send) or `exec` privileges for that task.