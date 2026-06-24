#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync } from "fs";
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
      timeout: 300000,
      maxBuffer: 50 * 1024 * 1024,
    });
  } catch (e) {
    return e.stdout || e.message;
  }
}

const dryRun = process.argv.includes("--dry-run");

console.log("=== NLM Weekly Refresh ===");
console.log(`Time: ${new Date().toISOString()}`);
if (dryRun) console.log("[DRY RUN]");
console.log();

const state = readState();

for (const [domain, cfg] of Object.entries(state.domains)) {
  const nb = cfg.active_notebook;
  console.log(`** ${cfg.label} **`);
  console.log(`  Notebook: ${nb.name} (${nb.id.slice(0, 12)}...)`);

  // step 1: regenerate mindmap
  console.log(`  Refreshing mindmap...`);
  if (dryRun) {
    console.log(`    [DRY RUN] Would run: nlm mindmap create ${nb.id}`);
  } else {
    const weekNum = Math.ceil((new Date().getDate()) / 7);
    const month = new Date().toISOString().slice(0, 7);
    const mapTitle = `Week ${weekNum} — ${month}`;
    const result = nlmExec(`mindmap create ${nb.id} --title "${mapTitle}" -y`);
    if (result.includes("✓")) {
      console.log(`    [ok] Mindmap: ${mapTitle}`);
    } else {
      console.log(`    [info] ${result.split("\n").find((l) => l.includes("Mind") || l.includes("error")) || result.slice(0, 100)}`);
    }
  }

  // step 2: create or update weekly digest note
  console.log(`  Updating weekly digest note...`);
  if (dryRun) {
    console.log(`    [DRY RUN] Would query + update note`);
  } else {
    const query = `Summarize the key decisions, actions, and outcomes from the sources in this notebook. Focus on: 1) Strategic decisions made, 2) Technical outcomes, 3) Lessons learned. Be concise — bullet points.`;
    const queryResult = nlmExec(`notebook query ${nb.id} "${query}"`);

    let answer = "";
    try {
      const data = JSON.parse(queryResult);
      answer = data.value?.answer || data.answer || "";
    } catch {
      answer = queryResult.slice(0, 2000);
    }

    if (answer) {
      const weekNum = Math.ceil((new Date().getDate()) / 7);
      const date = new Date().toISOString().split("T")[0];
      const noteTitle = `Weekly Digest — Week ${weekNum}`;
      const noteContent = `Auto-generated ${date}\n\n${answer}`;

      const createResult = nlmExec(`note create ${nb.id} --title "${noteTitle}" --content "${noteContent.replace(/"/g, '\\"').replace(/`/g, "'").slice(0, 4000)}"`);
      if (createResult.includes("✓")) {
        console.log(`    [ok] Note created: ${noteTitle}`);
      } else {
        console.log(`    [info] ${createResult.slice(0, 100)}`);
      }
    }
  }

  console.log();
}

state.pipeline.last_weekly_run = new Date().toISOString();
writeState(state);

console.log("=== Weekly refresh complete ===");
