# CLAWDBOT MEMORY CONFIG
Run this prompt to your Clawdbot:

---

"Enable memory flush before compaction and session memory search in my Clawdbot config. Set `compaction.memoryFlush.enabled` to true and set `memorySearch.experimental.sessionMemory` to true with sources including both memory and sessions. Apply config changes."

## What this enables:
**Memory Flush**: Your AI automatically saves everything important to a file right before its context gets wiped, so nothing slips through the cracks.

**Session Memory Search**: Your AI can search through every conversation it's ever had with you, even ones it no longer "remembers."

## Why it matters:
Without this, your agent forgets everything between sessions. Context resets on restart and you're starting fresh every time.

With this enabled, you have 10,000x better memory that persists across all conversations.