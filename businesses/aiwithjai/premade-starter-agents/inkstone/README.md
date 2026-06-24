# Inkstone Memory Seeds

`seed-memory.jsonl` contains safe starter memories only. It does not include private customer data.

Import pattern depends on the customer's Inkstone CLI/MCP setup. The install script copies this file into `memory/seed-memory.jsonl`; then either:

```bash
inkstone import memory/seed-memory.jsonl --db memory/inkstone.db
```

or configure the Inkstone MCP server to use the copied DB path.
