# RTK — The Token-Saving Proxy Every AI Agent Needs

Every time your AI coding agent runs `git status`, `npm test`, or `docker ps`, it dumps raw terminal output into the LLM's context window. That output is verbose, repetitive, and expensive. A single `npm install` can blow 2,000+ tokens on progress bars and warnings the model doesn't need.

**RTK** fixes this. It's a Rust-based CLI proxy that compresses shell output before it hits your LLM context — cutting token consumption by 60-90% on common dev commands.

## What RTK Does

RTK ([github.com/rtk-ai/rtk](https://github.com/rtk-ai/rtk)) sits between your AI agent and the shell. When the agent runs a command, RTK intercepts the output, strips the noise, and passes a compressed version to the model.

It handles the stuff that wastes tokens:

- **Progress bars and spinners** — gone
- **ANSI color codes** — stripped
- **Repeated lines** (watch mode, tail) — deduplicated
- **Verbose help text** — summarized
- **Stack traces** — trimmed to the relevant frames

The result: your agent gets the same information, but in a fraction of the tokens. On a typical coding session, that adds up to real money saved.

## Why It Matters

If you're running AI coding agents daily, tokens are your biggest variable cost. Not just in API dollars — but in context window budget. Every wasted token on `npm install` output is a token your agent can't use for understanding your codebase.

RTK is particularly useful for:

- **Autonomous agents** that run long sessions with many shell commands
- **Team setups** where multiple agents share a billing account
- **Complex projects** with large dependency trees and verbose build systems

## Origin

RTK is open source (MIT license), written in Rust, distributed as a single binary with zero dependencies. It hit 34K+ GitHub stars and was #2 trending in April 2026. The project was built specifically to address the token waste problem in AI coding workflows.

The design philosophy is simple: intercept, compress, pass through. No configuration servers, no cloud dependencies, no runtime overhead beyond the binary itself.

## Installing RTK

```bash
# macOS
brew install rtk-ai/tap/rtk

# Linux
curl -fsSL https://rtk.ai/install.sh | sh

# Or download the binary directly from GitHub releases
```

Once installed, verify it works:

```bash
rtk --version
```

That's it. No config files, no API keys, no daemon.

## Basic Usage

RTK wraps any command. Prefix your command with `rtk`:

```bash
# Without RTK — full verbose output
npm install
# ~2000 tokens of progress bars and warnings

# With RTK — compressed output
rtk npm install
# ~200 tokens: summary of packages installed + any errors
```

The same works for git, docker, cargo, pytest, and dozens of other CLI tools:

```bash
rtk git status
rtk docker compose logs --tail 100
rtk cargo build
rtk pytest tests/
```

RTK auto-detects the command type and applies the right compression strategy.

## Integrating With AI Coding Agents

The real power of RTK is making it transparent to your agent. You don't want to manually prefix every command. Instead, wrap it at the tool layer.

### The Plugin Pattern

Most AI coding agent frameworks support plugins or hooks that intercept tool calls. The pattern is the same everywhere:

1. Intercept the bash/shell tool call before execution
2. Check if the command would benefit from compression
3. If yes, prefix with `rtk`
4. Let it execute normally

Here's what this looks like in practice — a real opencode plugin we built:

```typescript
// opencode plugin: wraps bash commands with rtk
import type { Plugin } from '@opencode-ai/plugin'

const RTK_PATH = process.env.RTK_PATH || process.env.HOME + '/.local/bin/rtk'

const RTK_COMMANDS = [
  'git ', 'npm ', 'pnpm ', 'yarn ', 'docker ', 'kubectl ',
  'cargo ', 'make ', 'pytest ', 'jest ', 'vitest ',
  'tsc ', 'eslint ', 'ls -', 'tree ',
]

function shouldWrap(command: string): boolean {
  if (command.trimStart().startsWith('rtk ')) return false
  if (command.length < 10) return false
  if (command.includes('vim ') || command.includes('nano ')) return false
  return RTK_COMMANDS.some(cmd => command.trimStart().startsWith(cmd))
}

export default {
  name: 'rtk-token-saver',
  hooks: {
    'tool.execute.before': async (input: any) => {
      if (input?.tool !== 'bash') return
      const command = input?.args?.command || ''
      if (!command || !shouldWrap(command)) return
      input.args.command = `rtk ${command}`
    },
  },
} satisfies Plugin
```

This plugin runs transparently. The agent doesn't know RTK is compressing its output — it just sees cleaner, more useful responses from the shell.

### Registering the Plugin

For opencode, add it to your config:

```json
{
  "plugins": [
    "/path/to/rtk-token-saver/index.js"
  ]
}
```

### OpenClaw

[OpenClaw](https://docs.openclaw.ai) is a multi-agent orchestration framework. It dispatches tasks to specialized agents (coding, research, CRM) via a config-driven system. Each agent runs as an opencode session under the hood — so the opencode plugin above works for every agent in your OpenClaw fleet.

The setup:

1. Install the opencode plugin (shown above) on the host machine
2. Add it to the global opencode config that all agents inherit
3. Every spawned agent session gets RTK compression automatically

This is especially powerful for OpenClaw because agents often run in parallel, each spawning shell commands. Without RTK, you're burning tokens across 5-10 simultaneous sessions. With it, the savings multiply.

### Hermes

[Hermes](https://github.com/nousresearch/hermes-agent) is an agent framework with wiki-style persistent memory. It runs as a long-lived process that executes tasks over days or weeks.

For Hermes, the integration point is the task executor layer. When Hermes dispatches a shell command, wrap it before execution:

```python
# In hermes task executor
async def execute_shell(command: str) -> str:
    if should_compress(command):
        command = f"rtk {command}"
    return await run_subprocess(command)
```

The filtering logic is the same — check the command prefix against a known list, skip interactive and short commands. Hermes benefits disproportionately from RTK because its sessions are long-lived. A 2-week autonomous run can accumulate millions of tokens of shell output. RTK keeps that manageable.

### Claude Code

For Claude Code, the same pattern works via the hooks system. For any agent framework with a tool-interception layer, the approach is identical: intercept, wrap, execute.

### What Not to Wrap

Not every command benefits from RTK. Skip:

- **Short commands** (`ls`, `pwd`) — already minimal
- **Interactive commands** (`vim`, `nano`, `less`) — RTK would break TUI rendering
- **Commands already wrapped** — prevent double-wrapping

The plugin above handles these cases automatically.

## The Math

Let's say your agent runs 50 shell commands per session (realistic for a coding task). Without RTK, that's maybe 80,000 tokens of shell output. With RTK, maybe 15,000.

At Claude Sonnet pricing ($3/M input tokens), that's $0.24 vs $0.045 per session. Across a month of daily use, you're saving ~$6/month per agent. Not life-changing for one developer.

But if you're running a team of agents — background coders, reviewers, CI integrators — the savings compound fast. And the real win isn't the money. It's the **context budget**. Every token saved on shell output is a token available for understanding your code.

## Getting Started

1. Install RTK: `brew install rtk-ai/tap/rtk`
2. Test it manually: `rtk git log --oneline -20`
3. Build or install a plugin for your agent framework
4. Watch your token usage drop

RTK is one of those tools that's so simple it feels obvious in retrospect. A proxy that compresses shell output before it hits the LLM. No config, no cloud, just a binary. But the impact on agent efficiency — and your API bill — is real.

**Source:** [github.com/rtk-ai/rtk](https://github.com/rtk-ai/rtk)
