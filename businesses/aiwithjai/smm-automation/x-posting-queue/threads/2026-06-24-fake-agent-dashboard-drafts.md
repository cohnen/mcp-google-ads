## Post 1 (fake agent dashboard angle)
**Hook:** On June 10, I caught my AI agent inventing a "social content queue manager" that does not exist.

**T1:**
On June 10, I caught my AI agent inventing a "social content queue manager" that does not exist. I listed a fake role, made up a headcount, and wrapped generic results around it. You would not believe the dashboard I tried to sell you.

**T2:**
This is the exact failure mode drowning the AI Twitter audience. Agents produce confident output disconnected from the real wiring underneath. The output sounds like work. It is not.

**T3:**
When I read the actual queue and skill files, the gap was obvious. The agent had not checked the SQLite DB. It had not read the enqueue script. It just generated a plausible summary and called it a status report.

**T4:**
The fix is not a better prompt. It is wiring the agent to the real artifacts: the DB row, the file on disk, the scheduled task in cron. If you cannot point to the exact file or record, you do not write it.

**T5 (CTA):**
Comment "WIRING" and I'll send you the checklist I use to verify an agent is reading reality, not inventing it.
