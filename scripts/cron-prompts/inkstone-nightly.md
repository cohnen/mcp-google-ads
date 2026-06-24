# Inkstone Nightly Pipeline

Runs at midnight CST (6 AM UTC). Execute each step sequentially, wait for completion before moving to the next.

## Step 1: INGEST SESSIONS (~5-15 min with Gemma 4 local)

```bash
cd /Users/clawdbot/clawd/businesses/aiwithjai/unified-memory-mcp/inkstone && INKSTONE_DB=/Users/clawdbot/.inkstone/inkstone-full.db INKSTONE_WIKI=/Users/clawdbot/clawd/wiki INKSTONE_OLLAMA_MODEL=gemma4:e4b node dist/index.js ingest-sessions --days=1
```

## Step 1.5: INGEST FILES (~10-60 min with Gemma 4 local)

Wait for step 1 to finish. Then:

```bash
cd /Users/clawdbot/clawd/businesses/aiwithjai/unified-memory-mcp/inkstone && INKSTONE_DB=/Users/clawdbot/.inkstone/inkstone-full.db INKSTONE_WIKI=/Users/clawdbot/clawd/wiki INKSTONE_OLLAMA_MODEL=gemma4:e4b perl -e 'alarm 5400; exec @ARGV' -- node dist/index.js ingest-files --root=/Users/clawdbot/clawd
```

## Step 2: INDEX WIKI

Wait for step 1.5 to finish. Then:

```bash
cd /Users/clawdbot/clawd/businesses/aiwithjai/unified-memory-mcp/inkstone && INKSTONE_DB=/Users/clawdbot/.inkstone/inkstone-full.db INKSTONE_WIKI=/Users/clawdbot/clawd/wiki node dist/index.js index
```

## Step 3a: DREAM — FAST LOCAL (steps 1-7, no LLM, ~2-5 min)

Wait for step 2 to finish. Then:

```bash
cd /Users/clawdbot/clawd/businesses/aiwithjai/unified-memory-mcp/inkstone && INKSTONE_DB=/Users/clawdbot/.inkstone/inkstone-full.db INKSTONE_WIKI=/Users/clawdbot/clawd/wiki perl -e 'alarm 900; exec @ARGV' -- node dist/index.js dream --steps=1,2,3,4,5,6,7 --step-timeout=120
```

## Step 3b: DREAM — LLM-HEAVY (steps 8-14, 5 min timeout per step)

Wait for step 3a to finish. Then:

```bash
cd /Users/clawdbot/clawd/businesses/aiwithjai/unified-memory-mcp/inkstone && INKSTONE_DB=/Users/clawdbot/.inkstone/inkstone-full.db INKSTONE_WIKI=/Users/clawdbot/clawd/wiki INKSTONE_OLLAMA_MODEL=gemma4:e4b perl -e 'alarm 3600; exec @ARGV' -- node dist/index.js dream --steps=8,9,10,11,12,13,14 --step-timeout=300
```

## Step 4: GIT COMMIT + PUSH

Wait for step 3b to finish. Then:

```bash
cd /Users/clawdbot/clawd && git add wiki/ && git commit -m "inkstone nightly wiki update" && git push
```

## Rules

- Run ONE step at a time. Wait for it to complete. Then run the next.
- If a step fails or times out, log the error and continue to the next step.
- If all sessions were already processed in step 1, still run steps 2-4.
- Each dream step has its own timeout (2 min for fast, 5 min for LLM). Timed-out steps are skipped, not fatal.
- `perl -e 'alarm N; exec @ARGV'` is a safety net that kills the process after N seconds if Node hangs.
- Post a brief summary at the end with counts from each step.
- Mention <@826516320904151040> only if there are errors.
