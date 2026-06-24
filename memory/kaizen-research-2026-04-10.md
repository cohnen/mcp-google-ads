# Kaizen Research - AI Agent Space (2026-04-10)

## Findings

### 1. OpenCode v1.4.3 Released (Apr 10, 2026)
**Source:** https://opencode.ai/changelog
**What's new:**
- Fixed `agent create` for OpenAI OAuth accounts
- Interrupted Bash commands keep final output
- Added fast mode variants for Claude/GPT models
- Restored hidden session scrollbar as default
- Configurable OAuth redirect URIs for remote MCP servers

**Why it matters:** OpenCode continues rapid iteration with weekly releases. Fast mode variants could speed up our workflows. OAuth improvements enhance security for remote integrations.

### 2. MLX Support for Ollama on Apple Silicon (Mar 30, 2026)
**Source:** https://ollama.com/blog/mlx
**What's new:** Preview of fastest Ollama on Apple silicon powered by Apple's MLX framework.

**Why it matters:** 2-3x faster inference on M-series Macs. Could significantly improve local agent performance without cloud costs. Worth testing with our vector DB memory system.

### 3. Subagents and Web Search in Claude Code via Ollama (Feb 16, 2026)
**Source:** https://ollama.com/blog/web-search-subagents-claude-code
**What's new:** Ollama now supports subagents and web search directly in Claude Code.

**Why it matters:** More integrated workflows possible. Could simplify our multi-agent architecture if we adopt Ollama more deeply.

### 4. OpenClaw Simplest Setup via Ollama (Feb 23, 2026)
**Source:** https://ollama.com/blog/openclaw-tutorial
**What's new:** Setup OpenClaw in under two minutes with single Ollama command: `ollama launch openclaw`

**Why it matters:** Dramatically lowers barrier for new deployments. Could be useful for testing isolated agent setups.

### 5. OpenCode Event-Sourced Syncing System (Mar 26, 2026)
**Source:** OpenCode v1.3.3 changelog
**What's new:** Initial implementation of event-sourced syncing system for session data.

**Why it matters:** Event sourcing aligns with our preference for immutable state patterns. Could inform improvements to our memory system architecture.

### 6. Heap Snapshot Functionality in OpenCode TUI (Mar 24, 2026)
**Source:** OpenCode v1.3.2 changelog
**What's new:** Capture memory snapshots of TUI and server processes via "Write heap snapshot" command.

**Why it matters:** Debugging tool for memory leaks in long-running agents. Could help optimize our multi-agent system.

### 7. Prompt Slot Feature in OpenCode (Mar 29, 2026)
**Source:** OpenCode v1.3.4 changelog
**What's new:** Added prompt slot feature for customizable system prompts.

**Why it matters:** More flexibility in agent behavior tuning without code changes. Could implement role-specific prompts.

### 8. AI SDK v6 Support in OpenCode (Mar 29, 2026)
**Source:** OpenCode v1.3.4 changelog
**What's new:** Added support for AI SDK v6.

**Why it matters:** Keeps pace with latest AI tooling ecosystem. Vercel AI SDK is widely adopted.

### 9. Effect-Based Architecture Refactor in OpenCode
**Source:** Multiple OpenCode changelog entries
**What's new:** Major refactor to Effect-based architecture across Config, Plugin, Skill, Session, LSP services.

**Why it matters:** More robust error handling and async operations. Effect (functional programming library) provides better type safety and testing.

### 10. Model Routing Table Pattern (from our own AGENTS.md)
**Source:** /Users/clawdbot/clawd/AGENTS.md
**What's new:** Explicit model routing based on task type:
- External web content → Claude Sonnet 4.6/Opus (security)
- Conversations with Jai → Sonnet 4.6 (nuanced understanding)
- File operations → Haiku/Flash (cheap, deterministic)

**Why it matters:** Cost optimization while maintaining security. Pattern worth sharing with community.

## Prioritized Ideas to Try

### High Priority (This Week)
1. **Test MLX-powered Ollama** on M-series Mac for vector memory operations
2. **Implement model routing table** explicitly in all sub-agent spawns
3. **Explore OpenCode fast mode variants** for non-critical tasks

### Medium Priority (Next 2 Weeks)
4. **Test OpenClaw via Ollama** for isolated testing environments
5. **Implement prompt slots** for role-specific agent behaviors
6. **Add heap snapshot monitoring** to long-running agents

### Low Priority (Exploration)
7. **Evaluate Effect architecture patterns** for our TypeScript code
8. **Test event-sourced syncing** for agent state persistence
9. **Explore subagent web search integration** via Ollama

## Patterns Emerging
- **Weekly release cadence** for OpenCode (rapid iteration)
- **Apple MLX acceleration** becoming mainstream for local AI
- **Ollama as unifying layer** across tools (OpenCode, OpenClaw, Claude Code)
- **Event sourcing/Effect architecture** gaining traction for reliability
- **Cost-aware model routing** becoming necessary as usage scales

## Open Questions
1. How does Kimaki compare to OpenCode for our multi-agent needs?
2. What's the latest in vector DBs (ChromaDB vs alternatives)?
3. Are there new memory system patterns beyond our 3-layer approach?