# NotebookLM → AEO/GEO Content Workflow
*Build topical authority for AI search engines using NotebookLM as the knowledge engine*
*Created: 2026-03-02*

---

## The Strategy
**Traditional SEO:** Keywords + backlinks → Google rankings
**GEO/AEO (2026):** Comprehensive, accurate, structured content → AI engines cite you

When someone asks ChatGPT, Gemini, or Perplexity a question, they pull from sources that are:
- Authoritative on the specific topic (not generic)
- Structured so AI can parse and quote
- Deep enough to cover sub-questions
- Internally linked (signals topical breadth)

NotebookLM is the cheat code: it synthesizes your source documents into a knowledge graph. Each node in that graph = one topic AI engines search for. Each node = one blog post you own.

**Result:** When someone asks "how does OpenClaw agent memory work?" → your post is the answer.

## The OpenClaw NotebookLM Example

### What You Have
- NotebookLM with all LLM docs uploaded
- Knowledge of the full OpenClaw ecosystem
- Existing domain: ai.withjai.com (WordPress, REST API access confirmed)

### What You'll Build
A cluster of authoritative posts that make ai.withjai.com THE reference on OpenClaw for AI engines.

**Example node structure from OpenClaw NotebookLM:**
```
OpenClaw (root)
├── Architecture
│ ├── Agent types (main, sub, orchestrator)
│ ├── Multi-agent hierarchy
│ ├── Session management
│ └── Gateway system
├── Memory
│ ├── MEMORY.md structure
│ ├── Vector memory (ChromaDB)
│ ├── Session boundaries
│ └── Memory flush protocols
├── Tools
│ ├── Browser automation
│ ├── Message routing
│ ├── Cron scheduling
│ └── MCP integrations
├── Skills
│ ├── Skill anatomy
│ ├── SKILL.md structure
│ ├── Creating custom skills
│ └── ClaWHub marketplace
└── Deployment
 ├── Installation
 ├── Config management
 ├── Multi-channel setup
 └── Production hardening

Each leaf node = 1 blog post. That's ~20 posts that together form a complete authority cluster.

## The Workflow

### Step 1: NotebookLM Setup (CLI-Driven)
**Using `nlm` CLI (installed April 2026):**
```bash
# Create notebook
nlm notebook create "Topic Cluster Name"

# Add sources (URLs, files, text)
nlm source add <notebook_id> --url "https://example.com/docs"
nlm source add <notebook_id> --file "research.pdf"
nlm source add <notebook_id> --text "Raw notes or analysis text"

# Or use web research to auto-discover sources
nlm research start <notebook_id> --query "topic keyword" --depth deep
```

**Notebook ID:** After creating, save the notebook ID. You'll use it in all queries.

**Auth:** Already configured for `clawvershipps@gmail.com` via `nlm login` (April 2026).

### Step 2: Mindmap / Outline Export (CLI-Driven)
```bash
# Generate a structured outline via query
nlm notebook query <notebook_id> "Create a comprehensive topic outline for this subject. Organize as a tree with main topics and subtopics. Each leaf node should represent a distinct question someone would search for."

# Save output to file
nlm notebook query <notebook_id> "Create a comprehensive topic outline..." > drafts/notebooklm-[topic]-outline.md
```

The outline becomes your post list — each leaf node = 1 blog post.

### Step 3: Node → Blog Post Generation (CLI-Driven)
For each node in the outline, run a query and generate a blog post:

```bash
# Query the notebook for a specific topic node
nlm notebook query <notebook_id> "Write about [NODE TOPIC]. Include key concepts, how it works, why it matters, and common questions." > drafts/nlm-raw-[topic].md

# Or use batch queries across multiple topics at once
nlm batch query <notebook_id> --file queries.txt
```

**Query templates are in `zero-key-v2/queries/`** (5 templates: competitor-baseline, content-gaps, serp-patterns, article-blueprint, aeo-optimization).

Feed the raw NLM output into the agent for blog post writing.

**AEO-Optimized Post Structure:**
H1: [Primary Question the Post Answers]
 e.g., "How Does OpenClaw Agent Memory Work?"

Meta Description: Direct 1-sentence answer to the question

H2: What is [Topic]?
 → 2-3 paragraph definition, no jargon
 → Include primary source citation

H2: How Does [Topic] Work?
 → Step-by-step or conceptual breakdown
 → Code examples where relevant
 → Diagram if applicable

H2: Why [Topic] Matters
 → Real-world use case
 → What breaks without it

H2: [Topic] vs. [Alternative]
 → Comparison table
 → When to use which

H2: Common Questions About [Topic]
 → 5-8 FAQ items (Q&A format)
 → Direct answers, no hedging

H2: Key Takeaways
 → 3-5 bullet summary
 → Links to related posts (internal)

**Generation prompt (for Claude/Gemini):**
Using the following NotebookLM source material, write an AEO-optimized blog post
about [NODE TOPIC]. The post should:

1. Answer the question "[H1 QUESTION]" directly in the first paragraph
2. Be 800-1200 words (enough to be authoritative, not padded)
3. Include a FAQ section with 5+ questions AI engines would ask about this topic
4. Cite specific source documents where possible
5. Link naturally to these related posts: [LIST OF RELATED NODES]
6. Use conversational but precise language (how an expert explains to a smart non-expert)

Source material:
[PASTE NOTEBOOKLM Q&A OUTPUT FOR THIS NODE]

### Step 4: Auto-Publish via WordPress REST API
You already have WordPress credentials for ai.withjai.com.

**Script: `skills/aeo-publisher/publish-post.sh`**

```bash
#!/bin/bash

# Publish AEO blog post to ai.withjai.com
TITLE="$1"
CONTENT_FILE="$2"
CATEGORY="$3" # e.g., "openclaw-guides"
TAGS="$4" # e.g., "openclaw,agent-memory,multi-agent"

# Load WordPress credentials
source /Users/Shared/clawd/newsletter/.env

CONTENT=$(cat "$CONTENT_FILE")

curl -X POST \
 "$WP_SITE_URL/wp-json/wp/v2/posts" \
 -H "Authorization: Basic $WP_AUTH" \
 -H "Content-Type: application/json" \
 -d "{
 \"title\": \"$TITLE\",
 \"content\": \"$CONTENT\",
 \"status\": \"draft\",
 \"categories\": [\"$CATEGORY\"],
 \"tags\": \"$TAGS\"
 }"

Posts as **draft** first — always. Review before publishing.

### Step 5: Internal Linking
After generating all posts in a cluster, run the linker:

**Logic:**
- Every post gets links to 3-5 related posts in the same cluster
- Anchor text = the H1 question of the linked post (not generic "click here")
- Example: "For how this integrates with [Agent Memory]([url]), see our guide on..."

This signals to AI engines: these posts are part of a coherent knowledge cluster.

### Step 6: Schema Markup (AEO Critical)
Every post needs FAQ schema so AI engines can extract structured Q&A:

```html
<script type="application/ld+json">
{
 "@context": "https://schema.org",
 "@type": "FAQPage",
 "mainEntity": [{
 "@type": "Question",
 "name": "How does OpenClaw agent memory work?",
 "acceptedAnswer": {
 "@type": "Answer",
 "text": "OpenClaw agents use a three-layer memory system..."
 }
 }]
</script>

Add this to every post automatically via WordPress plugin or via REST API `meta` field.

## Cluster Roadmap

### Cluster 1: OpenClaw (Your NotebookLM Already Exists)
**Sources:** All LLM docs, OpenClaw GitHub, changelog
**Target domain:** ai.withjai.com/openclaw/
**Post count:** ~20 posts
**Time to create:** 2-3 days (one NotebookLM session + generation + review)
**AEO target:** Own "OpenClaw" topic for AI search

**Why start here:**
- You already have the NotebookLM built
- You have domain expertise
- OpenClaw is growing (just passed React on GitHub stars)
- Low competition for this specific niche

### Cluster 2: AI Agents / Multi-Agent Systems
**Sources:** OpenAI agent docs, Anthropic agent guides, OpenClaw docs, academic papers
**Target domain:** ai.withjai.com/ai-agents/
**Post count:** ~25 posts
**AEO target:** "how do AI agents work" queries

### Cluster 3: Tektiqua ERP Use Cases (Later)
**Sources:** Nomadix ERP build notes, Zoho docs, manufacturing workflow guides
**Target domain:** tektiqua.com/resources/
**Post count:** ~15 posts
**AEO target:** "AI ERP for small business" queries

## Implementation Plan

### Week 1 (Now)
- [ ] Export OpenClaw NotebookLM outline (manual, 30 min)
- [ ] Map nodes → 20 post titles
- [ ] Write first 3 posts (pilot test the workflow)
- [ ] Publish as drafts to ai.withjai.com
- [ ] Add FAQ schema to pilot posts
- [ ] Review: do they read as genuinely authoritative?

### Week 2
- [ ] Generate remaining 17 posts
- [ ] Build internal link structure
- [ ] Publish all 20 (after review)
- [ ] Track: does Perplexity/ChatGPT start citing ai.withjai.com?

### Week 3+
- [ ] Start Cluster 2 (AI Agents)
- [ ] Begin systematizing the workflow for Muse to run semi-automatically

## Automation Potential (NOW AVAILABLE — April 2026)
**`nlm` CLI is installed and authenticated.** The workflow can now be fully automated:

1. **Harper/Kestrel as AEO agent (cron-ready):**
  - `nlm notebook query <id>` pulls research programmatically
  - Agent writes blog post from raw NLM output
  - Posts to WordPress as drafts via REST API
  - Posts Discord notification: "3 new AEO drafts ready for review"

2. **Pipeline script pattern:**
```bash
# 1. Get notebook ID
NOTEBOOK_ID=$(nlm notebook list | jq -r '.[] | select(.title=="Cluster Name") | .id')

# 2. Run all 5 query templates
for query in zero-key-v2/queries/*.md; do
  QUERY_TEXT=$(sed -n '/^## Query:/,$ p' "$query" | tail -n +2)
  nlm notebook query "$NOTEBOOK_ID" "$QUERY_TEXT" > "drafts/nlm-$(basename $query .md).json"
done

# 3. Agent picks up JSON files, generates blog posts
```

3. **Cadence:** 2-3 new posts/week per active cluster (cron-triggered)

4. **Measurement:**
  - Track AI citations (search for your URL in Perplexity/ChatGPT answers)
  - Google Search Console: are "how does X work" queries landing?
  - Organic traffic to cluster pages

## The Core Insight
NotebookLM gives you what AI engines value most: **synthesized knowledge from authoritative primary sources.**

Most blog content is surface-level rewrites. Your posts will be grounded in primary sources (official docs, papers, real implementations) + your firsthand experience building with these tools.

That combination is what AI engines cite. It's what humans trust too.

*First action: Run `nlm notebook query <id> "Create topic outline"` on an existing notebook. The CLI is ready.*