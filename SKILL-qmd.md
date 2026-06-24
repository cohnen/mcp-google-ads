# QMD Skill

## What is QMD?
QMD (Quick Markdown) is a fast indexer and search tool for markdown files. It allows AI agents to search through large document collections without loading everything into context.

## Why Use QMD?
Instead of reading all 35 markdown files in the workspace (130K+ tokens), use QMD to:
- **Search** for specific content
- **Retrieve** only relevant sections
- **Query** using natural language with vector similarity

## Available Commands

### Search
```bash
qmd search "workflow automation" # Full-text search
qmd vsearch "AI agent patterns" # Vector similarity search
qmd query "content strategy" # Combined search + reranking
```

### Get Documents
qmd get AGENTS.md # Get full file
qmd get AGENTS.md:50 -l 20 # Get 20 lines starting at line 50
qmd multi-get "*.md" -l 100 # Get multiple files, first 100 lines each

### Collections
qmd collection list # Show all collections
qmd ls clawd-workspace # List files in collection

## Collection Setup
**Collection already created:** `clawd-workspace`
- Path: ~/clawd/
- Files: 35 markdown files
- Indexed: Yes

## When to Use
**DO use QMD when:**
- Looking for specific information in large files
- Need to search across multiple documents
- Want to avoid context bloat

**DON'T use QMD when:**
- Reading small files (under 100 lines)
- Files are already in context
- Need the full document structure

## Examples
**Find LinkedGraphix content:**
qmd search "LinkedGraphix posting schedule"

**Get specific section:**
qmd get posting-schedule-week-1.md

**Search all content ideas:**
qmd query "content ideas for LinkedIn"

## Pro Tips
1. **Use qmd query for best results** - combines BM25 + vector + reranking
2. **Limit results** with `-n 3` to get top 3 matches only
3. **Use line numbers** `qmd get FILE:LINE -l 50` for precise extraction
4. **Search first, read second** - find what you need, then get full context

## Configuration
This skill is available as `qmd` in the system. The workspace is pre-indexed and ready to use.

## Memory Management
Using QMD reduces context from ~130K tokens to ~5-10K tokens per query by:
- Indexing files instead of loading them
- Returning only relevant snippets
- Avoiding full file injection

**Result:** Faster responses, lower costs, better performance.