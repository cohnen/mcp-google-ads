# MULTI-MODEL ROUTING SETUP
Stop using Opus for everything. Route tasks to the right model and save 90%+ on API costs.

---

## The Problem
Using Opus 4.5 for everything is "blatantly retarded" - you're burning through your budget and overpaying for simple tasks.

## The Solution
Kimi K2.5, Best For=Chat, quick back-and-forth, Cost=Free right now, Speed=Very fast
Opus 4.5 / Codex, Best For=Coding, planning, Cost=Expensive, Speed=Slower
Gemini 2.5, Best For=Deep research, Cost=Mid, Speed=Medium

## Setup

### Option 1: Manual Model Switching (Quick Start)
When starting a task, specify the model:

```bash

# For coding
clawdbot --model opus "write me a function"

# For chat/research
clawdbot --model kimi "what's the best way to X"

# For deep analysis
clawdbot --model gemini "research this topic deeply"
```

### Option 2: Mode-Based Routing (Recommended)
In your Clawdbot config, set up modes:

1. Select "plan mode" and choose Opus
2. Switch to "build mode" and select Kimi K2.5
3. Your choices persist per mode

Reference: OpenCode supports this pattern (Mariusz Kurman's setup)

### Option 3: Agent-Level Routing (Advanced)
Create different agents for different tasks:

```json
{
 "agents": {
 "coder": {
 "model": "opus-4.5",
 "focus": "coding"
 },
 "researcher": {
 "model": "gemini-2.5",
 "focus": "research"
 "chatter": {
 "model": "kimi-k2.5",
 "focus": "quick tasks"
 }

## Cost Comparison (Example)
- Using Opus for everything: $100/month
- Using Kimi for chat + Opus for coding: $15/month
- Using all three correctly: ~$8/month

**Savings: 92%**

## Important Notes
️ **Kimi K2.5 data retention**: Moonshot API sends data to China. If this concerns you, use OpenRouter with ZDR (zero data retention) and Fireworks (US, no logs).

️ **Kimi free tier**: Limited time in OpenCode right now. Take advantage before it expires.