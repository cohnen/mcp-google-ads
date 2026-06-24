---
archived_at: 2026-05-18T01:07:50.580Z
original_chunk_id: /Users/clawdbot/clawd/memory/2026-02-02-aiwithjai-moltbot-research-guide.md::3
original_path: /Users/clawdbot/clawd/memory/2026-02-02-aiwithjai-moltbot-research-guide.md
lifecycle: archived
---
### **4. Sub-Agent Orchestration**
- Using **Claude Code**, spawns specialized sub-agents
- Acts as "orchestrator" for larger automated teams
- Parallel execution: backend + frontend + QA simultaneously
- **Analogy:** Chief of Staff → Project Orchestrators → Specialists

## Hardware & Hosting Options

### **Local Hardware Trend**
- **Mac Mini** ($600-700): Most popular for dedicated bot "home"
 - Natural "guardrail" — keeps bot away from primary data
 - Always-on, low latency
 - 24/7 availability

 - **High-End Local Servers:**
 - Mac Studio with 128GB RAM for GPT-OSS 120B
 - Stricks Halo with massive local models
 - Private "super-intelligence" — offline, no API costs

- **Virtual Private Servers (VPS):**
 - Digital Ocean, Hostinger, Hetzner
 - Cost: $5-20/month
 - 24/7 presence, cloud accessibility

### **Sandboxing & Security**
- **Docker Containers:** Isolate bot's environment
- **UTM (Virtual Machine): "Mac inside a Mac" approach
- **Dedicated Physical Machine:** Old laptop with no personal data
- **Purpose:** Limit "blast radius" if bot goes rogue

**Trade-offs:**
| Mac Mini | $$$ | Excellent | Medium | Easy |
| VPS | $ | Variable | High | Medium |
| Docker | $ | Variable | Highest | Hard |

## LLM Providers: The "Brain" Options

### **Cloud Models (API-based)**
 - **Anthropic Claude:**
 - **Opus 4.5:** Most capable "brain," expensive
