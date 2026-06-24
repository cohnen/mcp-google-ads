---
id: fact-1779072311667-kaizen-e
category: fact
confidence: 0.95
tags: ["kaizen", "email", "pipeline", "newsletter", "critical-system"]
lifecycle: active
created: 2026-05-18T02:45:11.667Z
last_accessed: 2026-05-18T02:45:11.667Z
access_count: 0
---
Kaizen Email Pipeline — the system that "blew Jai's mind" (his words, May 2026). Full pipeline: research → blog articles → WordPress publish → social posts → HTML email digest → send via gog CLI. Key files: scripts/kaizen-pipeline/kaizen-pipeline.sh (full), kaizen-newsletter.sh (email-only), build-email.js (HTML builder), blog-generation-prompt.md (writing rules). Sends via: gog gmail send --account clawvershipps@gmail.com --to changizin@gmail.com, requires GOG_KEYRING_PASSWORD=Kestrel. Cron #144 (Fri 17:00 UTC, Harper agent, #harper channel) runs the full pipeline including article writing + email send. Cron #143 (Fri 15:00 UTC) produces the research report. Cron #142 (Tue 15:00 UTC) is mid-week research. Blog articles follow AEO + Narrative dual-post format with strict voice rules (no AI vocab, no em dashes, opinionated). Email uses dark theme HTML with article links. Last emails sent: Apr 26 (×2), May 1, then pipeline died. Revived May 17 2026 — scripts fixed, crons restored. WP: ai.withjai.com user=jairod. (source: Jairo feedback, 2026-05-18)
