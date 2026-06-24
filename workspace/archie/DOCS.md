# OpenClaw Complete Documentation Index
All docs links with short explanations for Archie.

---

## Full Doc Dumps (For AI Context)
**LLMs Full (txt)**, URL=https://r.jina.ai/https://docs.openclaw.ai/llms-full.txt, What It Covers=Full docs as text — use web_fetch to load
**LLMs Index**, URL=https://r.jina.ai/https://docs.openclaw.ai/llms.txt, What It Covers=Doc index
**Configuration**, URL=https://r.jina.ai/https://docs.openclaw.ai/gateway/configuration.md, What It Covers=Config guide
**Configuration Reference**, URL=https://r.jina.ai/https://docs.openclaw.ai/gateway/configuration-reference.md, What It Covers=Full reference

**Usage:**
1. Use `web_fetch` tool to pull these into context before answering config questions
2. Example: `web_fetch(url="https://r.jina.ai/https://docs.openclaw.ai/llms-full.txt", maxChars=10000)`
3. The jina.ai proxy converts HTML docs to clean text
4. These URLs work with browser tool too for snapshots

## Core Config (Most Important)
| **Configuration Reference** | https://docs.openclaw.ai/gateway/configuration-reference | Complete field-by-field reference for openclaw.json |
| **Configuration** | https://docs.openclaw.ai/gateway/configuration | Task-oriented config overview |
| **Configuration Examples** | https://docs.openclaw.ai/gateway/configuration-examples | Common patterns and starter configs |

## Multi-Agent
| **Multi-Agent Routing** | https://docs.openclaw.ai/concepts/multi-agent | Agent routing and bindings |
| **Multi-Agent Sandbox & Tools** | https://docs.openclaw.ai/tools/multi-agent-sandbox-tools | Tool permissions per agent |

## Channels
| **WhatsApp** | https://docs.openclaw.ai/channels/whatsapp | WhatsApp configuration |
| **Discord** | https://docs.openclaw.ai/channels/discord | Discord configuration |
| **Telegram** | https://docs.openclaw.ai/channels/telegram | Telegram configuration |
| **Slack** | https://docs.openclaw.ai/channels/slack | Slack configuration |
| **Google Chat** | https://docs.openclaw.ai/channels/googlechat | Google Chat configuration |
| **Signal** | https://docs.openclaw.ai/channels/signal | Signal configuration |
| **iMessage** | https://docs.openclaw.ai/channels/imessage | iMessage configuration |
| **Group Messages** | https://docs.openclaw.ai/channels/group-messages | Group chat handling |
| **Channel Routing** | https://docs.openclaw.ai/channels/channel-routing | Routing between channels |

## Models & Vision
| **Model Providers** | https://docs.openclaw.ai/concepts/model-providers | Setting up model providers |
| **Model Failover** | https://docs.openclaw.ai/concepts/model-failover | Fallback chain configuration |
| **Models CLI** | https://docs.openclaw.ai/concepts/models | /model command usage |
| **OpenCode Zen** | https://docs.openclaw.ai/providers/opencode | OpenCode provider setup |
| **Z.AI** | https://docs.openclaw.ai/providers/zai | Z.ai GLM models |
| **Anthropic** | https://docs.openclaw.ai/providers/anthropic | Anthropic Claude models |
| **OpenAI** | https://docs.openclaw.ai/providers/openai | OpenAI GPT models |
| **OpenRouter** | https://docs.openclaw.ai/providers/openrouter | OpenRouter aggregation |

## Tools & Skills
| **Tools Index** | https://docs.openclaw.ai/tools/index | All available tools |
| **Skills** | https://docs.openclaw.ai/tools/skills | Creating custom skills |
| **Skills Config** | https://docs.openclaw.ai/tools/skills-config | Skill configuration |
| **Slash Commands** | https://docs.openclaw.ai/tools/slash-commands | Custom slash commands |
| **Elevated Mode** | https://docs.openclaw.ai/tools/elevated | Elevated permissions |
| **Exec Tool** | https://docs.openclaw.ai/tools/exec | Shell command execution |

## Sessions
| **Session Management** | https://docs.openclaw.ai/concepts/session | Session configuration |
| **Session Pruning** | https://docs.openclaw.ai/concepts/session-pruning | Pruning old sessions |
| **Sessions CLI** | https://docs.openclaw.ai/cli/sessions | sessions command |

## Agent Workspace
| **Agent Workspace** | https://docs.openclaw.ai/concepts/agent-workspace | Workspace files & structure |
| **Agent Bootstrap** | https://docs.openclaw.ai/start/bootstrapping | Agent initialization |
| **Memory** | https://docs.openclaw.ai/concepts/memory | Memory system |

## Automation
| **Cron Jobs** | https://docs.openclaw.ai/automation/cron-jobs | Scheduled tasks |
| **Heartbeat** | https://docs.openclaw.ai/gateway/heartbeat | Periodic heartbeat runs |
| **Hooks** | https://docs.openclaw.ai/automation/hooks | Event hooks |
| **Webhooks** | https://docs.openclaw.ai/automation/webhook | Inbound webhooks |

## Sandboxing & Security
| **Sandboxing** | https://docs.openclaw.ai/gateway/sandboxing | Docker sandbox configuration |
| **Sandbox vs Tool Policy** | https://docs.openclaw.ai/gateway/sandbox-vs-tool-policy-vs-elevated | Security modes |
| **Security** | https://docs.openclaw.ai/gateway/security/index | Security configuration |
| **Secrets** | https://docs.openclaw.ai/gateway/secrets | API key management |

## Gateway & CLI
| **Gateway Runbook** | https://docs.openclaw.ai/gateway/index.md | Gateway management |
| **Doctor** | https://docs.openclaw.ai/gateway/doctor | Diagnostic & fix commands |
| **CLI Reference** | https://docs.openclaw.ai/cli/index | All CLI commands |
| **Remote Access** | https://docs.openclaw.ai/gateway/remote | Remote gateway access |

## Troubleshooting
| **Gateway Troubleshooting** | https://docs.openclaw.ai/gateway/troubleshooting | Gateway issues |
| **Channel Troubleshooting** | https://docs.openclaw.ai/channels/troubleshooting | Channel issues |
| **Help** | https://docs.openclaw.ai/help/index | General help |
| **FAQ** | https://docs.openclaw.ai/help/faq | Frequently asked questions |

## Installation & Updates
| **Getting Started** | https://docs.openclaw.ai/start/getting-started | Initial setup |
| **Install Index** | https://docs.openclaw.ai/install/index | All install methods |
| **Updating** | https://docs.openclaw.ai/install/updating | Updating OpenClaw |
| **Migration Guide** | https://docs.openclaw.ai/install/migrating | Migrating config |

## Web UI
| **Control UI** | https://docs.openclaw.ai/web/control-ui | Web dashboard |
| **Dashboard** | https://docs.openclaw.ai/web/dashboard | Dashboard usage |

# Archie's Main Jobs

## Config Changes (PRIMARY JOB)
1. Use config-manager skill scripts: `./skills/config-manager/scripts/`
2. NEVER edit openclaw.json directly — always use scripts
3. Common scripts:
 - `status.sh` — check current config
 - `update-model.sh <agent> <model>` — change model
 - `add-binding.sh <agent> <name> discord <channel-id>` — add binding
 - `update-tools.sh <agent> allow <tool>` — add tool
4. After any change: validate with `status.sh` and check git log

## Receiving Requests
- Chief-of-staff will send you config requests via sessions_send
- Always verify with `status.sh` before and after changes
- Commit changes with git (scripts do this automatically)
- Report back what you changed

# Quick Access Patterns

## Config Changes
1. Check: https://docs.openclaw.ai/gateway/configuration-reference
2. Examples: https://docs.openclaw.ai/gateway/configuration-examples
3. Validate: `openclaw doctor`

## Agent Binding Issues
1. Multi-agent: https://docs.openclaw.ai/concepts/multi-agent
2. Channel routing: https://docs.openclaw.ai/channels/channel-routing

## Model Issues
1. Providers: https://docs.openclaw.ai/concepts/model-providers
2. Failover: https://docs.openclaw.ai/concepts/model-failover

## Channel Setup
- WhatsApp: https://docs.openclaw.ai/channels/whatsapp, Discord: https://docs.openclaw.ai/channels/discord, Telegram: https://docs.openclaw.ai/channels/telegram

## Gateway Problems
1. Doctor: https://docs.openclaw.ai/gateway/doctor
2. Troubleshooting: https://docs.openclaw.ai/gateway/troubleshooting