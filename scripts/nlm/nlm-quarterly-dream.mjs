#!/usr/bin/env node

import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { execSync } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = "/Users/clawdbot/clawd";
const STATE_PATH = join(ROOT, "memory", "nlm-state.json");
const NLM = process.env.NLM || "/Users/clawdbot/.local/bin/nlm";

function readState() {
  return JSON.parse(readFileSync(STATE_PATH, "utf-8"));
}

function writeState(state) {
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + "\n", "utf-8");
}

function nlmExec(args) {
  try {
    return execSync(`${NLM} ${args} 2>&1`, {
      encoding: "utf-8",
      timeout: 180000,
      maxBuffer: 50 * 1024 * 1024,
    });
  } catch (e) {
    return e.stdout || e.message;
  }
}

function extractAnswer(raw) {
  try {
    const data = JSON.parse(raw);
    return data.value?.answer || data.answer || "";
  } catch {
    return raw.slice(0, 4000);
  }
}

function getCurrentQuarter() {
  const month = new Date().getMonth();
  const year = new Date().getFullYear();
  const q = Math.floor(month / 3) + 1;
  return `Q${q} ${year}`;
}

const dryRun = process.argv.includes("--dry-run");

console.log("=== NLM Quarterly Deep Dream ===");
console.log(`Time: ${new Date().toISOString()}`);
console.log(`Quarter: ${getCurrentQuarter()}`);
if (dryRun) console.log("[DRY RUN]");
console.log();

const state = readState();

for (const [domain, cfg] of Object.entries(state.domains)) {
  const lt = cfg.long_term_notebook;
  if (!lt) {
    console.log(`[skip] ${cfg.label}: no long-term notebook`);
    continue;
  }

  console.log(`** ${cfg.label} **`);
  console.log(`  Long-term: ${lt.name} (${lt.quarterly_sources || 0} sources)`);

  // step 1: query long-term for last 3 months
  console.log(`  Step 1: Synthesizing quarterly summary...`);

  if (dryRun) {
    console.log(`    [DRY RUN] Would query and synthesize`);
    console.log();
    continue;
  }

  const query = `Synthesize all the decisions, outcomes, and lessons from the monthly digests in this notebook into a single coherent quarterly summary. Prioritize: 1) Strategic pivots and why they happened, 2) Technical breakthroughs and failures, 3) Business outcomes (revenue, leads, partnerships), 4) Hard-won lessons (things we learned the wrong way first). Be specific with dates and context.`;

  const result = nlmExec(`notebook query ${lt.id} "${query}"`);
  const summary = extractAnswer(result);

  if (!summary || summary.length < 50) {
    console.log(`    [skip] No content to synthesize`);
    console.log();
    continue;
  }

  console.log(`    Synthesized ${summary.length} chars`);

  // step 2: upload as quarterly source
  const quarter = getCurrentQuarter();
  const title = `Quarterly Summary: ${quarter}`;
  const content = `# Quarterly Summary: ${quarter}\n\nDomain: ${cfg.label}\nAuto-synthesized: ${new Date().toISOString()}\n\n---\n\n${summary}`;
  const tmpFile = `/tmp/nlm-quarterly-${domain}-${Date.now()}.md`;

  const { writeFileSync: write } = await import("fs");
  writeFileSync(tmpFile, content, "utf-8");

  const uploadResult = nlmExec(`source add ${lt.id} --text "$(cat ${tmpFile})" --title "${title}" --wait`);
  if (uploadResult.includes("✓")) {
    console.log(`    [ok] Uploaded: ${title}`);
    lt.quarterly_sources = (lt.quarterly_sources || 0) + 1;
  } else {
    console.log(`    [fail] ${uploadResult.slice(0, 100)}`);
  }

  try { require("fs").unlinkSync(tmpFile); } catch {}

  // step 3: optionally remove the 3 monthly sources
  // (they're now consolidated into the quarterly summary)
  console.log(`  Step 2: Monthly sources kept (raw detail available for deep queries)`);
  console.log();
}

state.pipeline.last_quarterly_dream = new Date().toISOString();
writeState(state);

console.log("=== Quarterly deep dream complete ===");
