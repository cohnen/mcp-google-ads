# Thread: Cron > Heartbeats — Ryan Carson

## Post 1 (Cron Beats Heartbeats)

**Hook:** There is a setting in OpenClaw that keeps your agent alive.

**T1:**
There is a setting in OpenClaw that keeps your agent alive.

It does not work.

**T2:**
"Heartbeats are not actually a time triggered thing. It is basically saying whenever I think about it, I should do this thing."

Ryan Carson, a 5x founder running his startup solo with AI agents, stopped trusting heartbeats. He uses cron jobs instead.

**T3:**
Every 15 minutes, a cron fires. Runs the executive assistant skill. Checks email, calendar, priorities. Pings him in Slack.

Deterministic. Repeatable. Bulletproof.

**T4:**
He also has:
- Nightly backup cron (agent backs itself up to git)
- Daily prospecting cron (finds leads, drafts outreach emails)
- Weekly test cron (runs entire app UX via browser automation)

All cron + skill. That is the whole pattern.

**T5:**
One rule: keep it dry.

Do not put instructions in the cron AND the skill. The cron just triggers. The skill does the work.

"You want everything to be dry. You do not want a big message in this cron that is then repeated in the skill."

**T6:**
The takeaway: if you are relying on heartbeats to keep your agent running, you are hoping. Not controlling.

Cron jobs do not hope. They fire.

**T7 (CTA, reply only):**
This is what I build. AI employees that run, monitor, and fix themselves.

ai.withjai.com/ai-employee/
