---
archived_at: 2026-05-18T01:07:50.635Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-03-11.md::1
original_path: /Users/clawdbot/clawd/memory/2026-03-11.md
lifecycle: archived
---

## 8:26 AM - Hermes 3 Agent Spawning Insights
- **OpenRouter Free Tier Limitation**: Attempted to use `nousresearch/hermes-3-llama-3.1-405b:free` for a subagent. It failed because the free tier endpoints on OpenRouter do not support tool/function calling (`404 No endpoints found that support tool use`).
- **Resolution Path**: To use Hermes 3 as an agent in OpenClaw, we must use paid OpenRouter routing or the official Nous Portal API directly.
- **Archie Tasks Delegated**: Instructed Archie (via Discord) to implement the native `openclaw backup create` command as a daily cron (replacing the buggy GitHub script) and to switch the embedding provider from OpenAI to Google to resolve 429 errors breaking memory search.

## 9:55 AM - Paperclip API Documentation Research

- **Heartbeat Endpoint Identified**: Paperclip provides `POST /agents/:agentId/heartbeat/invoke` for triggering agent heartbeats programmatically.
- **Integration Pattern**: Paperclip works as a control plane that can invoke agents via HTTP webhooks (fire-and-forgit pattern) or scheduled timers.
- **Agent Capabilities**: OpenClaw agents can plug into Paperclip via HTTP adapter - the heartbeat is a "wake up" signal, then agent calls Paperclip API to fetch context and report status.
- **Base API**: All endpoints under `/api`, running at http://127.0.0.1:3100 (local dev).
- **Documentation Sources**:
  - PRODUCT.md: High-level concepts (companies, agents, heartbeats, governance)
  - SPEC-implementation.md: Concrete V1 build contract with API routes
  - AGENTS.md: Contributor guidance, confirms /api base path and agent API key auth

## 10:23 AM - BitNet Native Inference Prototyping
- **Initiative**: Started testing Microsoft's BitNet (bitnet.cpp) framework for running 1.58-bit ternary LLMs locally on CPU.
- **Value Proposition**: BitNet claims 1.3x to 5x speedups on ARM CPUs (MacBook/Mac mini) with 16-32x memory drop, running large models (up to 100B) offline without GPUs. If successful, this permanentely eliminates API costs and 429 rate limit issues for OpenClaw.
- **Progress**: Cloned the `microsoft/BitNet` repo, checked out submodules (llama.cpp fork), and initiated environment setup (Python 3.11+ dependencies and LLVM/CMake compiler tools).

## 10:28 AM - BitNet Compile Fix

- **Error**: First compile attempt failed due to Python version mismatch
  - Used Python 3.13.7 (system default)
  - Requirements.txt specifies `torch~=2.2.1` which only supports Python <3.13 (3.11 or 3.12)
  - Error: `No matching distribution found for torch~=2.2.1`
- **Fix Applied**: Restarted environment with Python 3.11.13 (available via Homebrew)
  - Removed old venv, recreated with Python 3.11
  - Installing dependencies with correct Python version now

## 10:28 AM - Self-Critique

- **Delegation failure**: Tasks delegated to Archie at 8:26 AM (memory fix, backup command, embedding switch) show zero movement after ~2 hours. No verification loop or follow-up mechanism in place.
- **Compile assumption**: Started long-running BitNet compile without clear success criteria or check-in time. This violated "close the loop" protocol.
- **Hermes 3 status**: Cannot verify due to `tools.sessions.visibility=tree` restriction. Subagent not appearing in list, indicating likely completion or failure.

## 10:43 AM - BitNet Test Results

