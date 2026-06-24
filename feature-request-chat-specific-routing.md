# Feature Request: Chat-Specific Routing for Cron/Wake Events
**Status:** Requested
**Date:** 2026-02-02
**Requested by:** Jai (clawdbot user)

---

## Problem
When using `cron.wake` or scheduling reminders, the event is delivered to the **main session** which then routes to a default channel, rather than the specific chat where the reminder was originally requested.

**Example Scenario:**
1. User requests reminder in WhatsApp DM: "Remind me in 2 hours"
2. Agent sets up cron/wake event
3. 2 hours later → reminder arrives in Telegram DM (default channel), not WhatsApp

**Current Behavior:**
- `cron.wake` delivers to main session context
- Main session routing is configured to a default channel
- No way to specify "reply to this specific chat"

## Desired Behavior
Cron/wake events should be delivered to the **same chat/channel** where they were requested, OR allow explicit targeting of the source context.

**Option A: Automatic Context Retention**
```javascript
// When agent creates cron/wake event
cron.wake({
 text: "Remember to run permissions command",
 mode: "now",
 // Automatically capture and replay to source chat
 sourceContext: true // NEW
})
```

**Option B: Explicit Source ID**
// Config exposes current session/chat metadata
const currentChat = session.context.chatId; // NEW: e.g., "+5212281698360:whatsapp"

 text: "Reminder",
 targetChatId: currentChat // NEW: explicit targeting

## Proposed Implementation

### 1. Session Context Enhancement
Add `session.context` metadata to expose:
session.context = {
 channel: "whatsapp" | "telegram" | "discord",
 chatId: "+5212281698360" | "8042575657" | "guild-channel-id",
 isDM: true | false,
 sessionId: "agent:main:main"
}

### 2. Cron Schema Extension
Add optional `target` field to cron job schema:
```json
{
 "schedule": { "kind": "at", "atMs": 1738528800000 },
 "payload": { "kind": "systemEvent", "text": "Reminder" },
 "target": { // NEW
 "channel": "whatsapp",
 "chatId": "+5212281698360"
 },
 "sessionTarget": "main"

### 3. Wake Event Enhancement
`cron.wake` tool accepts optional `target` parameter:
 text: "Reminder text",
 target: session.context // Auto-inherit from current context

## Use Cases
1. **Personal Reminders:** User asks for reminder in WhatsApp → arrives in WhatsApp
2. **Project-Specific Context:** Reminder requested in project Discord channel → delivered to that channel
3. **Multi-Channel Users:** Users active on multiple platforms get context-aware routing
4. **Agent Handoffs:** Sub-agent can schedule reminder to user's preferred channel

## Backward Compatibility
- Existing cron jobs without `target` field continue to route via main session default
- New `target` field is optional
- Default behavior unchanged unless explicitly used

## Priority
**Medium-High** - Improves user experience significantly for multi-channel users

## Related Issues
- Config has multiple channels bound to same agent
- `dmScope: "per-channel-peer"` shows intent for context separation
- Current cron/wake doesn't respect this context awareness