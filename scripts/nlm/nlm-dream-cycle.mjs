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
      timeout: 120000,
      maxBuffer: 50 * 1024 * 1024,
    });
  } catch (e) {
    return e.stdout || e.message;
  }
}

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function extractAnswer(raw) {
  try {
    const data = JSON.parse(raw);
    return data.value?.answer || data.answer || "";
  } catch {
    return raw.slice(0, 4000);
  }
}

const dryRun = process.argv.includes("--dry-run");
const force = process.argv.includes("--force");

console.log("=== NLM Dream Cycle (Monthly Rotate) ===");
console.log(`Time: ${new Date().toISOString()}`);
if (dryRun) console.log("[DRY RUN]");
console.log();

const state = readState();
const currentMonth = getCurrentMonth();

let anyRotated = false;

for (const [domain, cfg] of Object.entries(state.domains)) {
  const active = cfg.active_notebook;

  if (active.month === currentMonth && !force) {
    console.log(`[skip] ${cfg.label}: already on ${currentMonth}`);
    continue;
  }

  anyRotated = true;
  console.log(`** ${cfg.label} **`);
  console.log(`  Current active: ${active.name} (month: ${active.month})`);

  // step 1: distill
  console.log(`  Step 1: Distilling knowledge...`);
  let distilled = "";

  if (dryRun) {
    distilled = "[DRY RUN] Would query for monthly summary";
    console.log(`    [DRY RUN] Would distill from ${active.id}`);
  } else {
    const query = `Extract ALL significant decisions, lessons learned, and outcomes from this month's sessions. For each item include: 1) The decision or lesson, 2) Why it matters, 3) Date/context if available. Organize by: Strategic Decisions, Technical Outcomes, Lessons Learned, Business Results.`;
    const result = nlmExec(`notebook query ${active.id} "${query}"`);
    distilled = extractAnswer(result);
    console.log(`    Distilled ${distilled.length} chars`);
  }

  // step 2: upload distillation to long-term
  console.log(`  Step 2: Saving to long-term memory...`);
  const lt = cfg.long_term_notebook;

  if (lt && !dryRun) {
    const monthLabel = active.month;
    const title = `Monthly Digest: ${monthLabel}`;
    const content = `# Monthly Digest: ${monthLabel}\n\nDomain: ${cfg.label}\nAuto-distilled: ${new Date().toISOString()}\n\n---\n\n${distilled}`;
    const tmpFile = `/tmp/nlm-distill-${domain}-${Date.now()}.md`;
    writeFileSync(tmpFile, content, "utf-8");
    const uploadResult = nlmExec(`source add ${lt.id} --text "$(cat ${tmpFile})" --title "${title}" --wait`);
    if (uploadResult.includes("✓")) {
      console.log(`    [ok] Uploaded to long-term: ${title}`);
      lt.quarterly_sources = (lt.quarterly_sources || 0) + 1;
    } else {
      console.log(`    [fail] ${uploadResult.slice(0, 100)}`);
    }
    try { require("fs").unlinkSync(tmpFile); } catch {}
  } else if (!lt) {
    console.log(`    [skip] No long-term notebook. Run 'nlm-state.mjs create-long-term' first.`);
  } else {
    console.log(`    [DRY RUN] Would upload to long-term`);
  }

  // step 3: archive the active notebook
  console.log(`  Step 3: Archiving...`);
  const archiveName = `Archive — ${cfg.label} ${active.month}`;

  if (dryRun) {
    console.log(`    [DRY RUN] Would rename to: ${archiveName}`);
  } else {
    nlmExec(`notebook rename ${active.id} "${archiveName}"`);
    nlmExec(`tag remove ${active.id} --tags "active"`);
    nlmExec(`tag add ${active.id} --tags "archive,${domain}"`);
    cfg.archive_notebooks.push({
      id: active.id,
      name: archiveName,
      month: active.month,
    });
    console.log(`    [ok] Archived: ${archiveName}`);
  }

  // step 4: create new active notebook
  console.log(`  Step 4: Creating new active notebook...`);
  const newName = `Clawver Memory — ${cfg.label} ${currentMonth}`;

  if (dryRun) {
    console.log(`    [DRY RUN] Would create: ${newName}`);
  } else {
    const createResult = nlmExec(`notebook create "${newName}"`);
    const idMatch = createResult.match(/ID:\s*([\w-]+)/);
    if (idMatch) {
      const newId = idMatch[1].trim();
      nlmExec(`tag add ${newId} --tags "active,${domain}"`);
      cfg.active_notebook = {
        id: newId,
        name: newName,
        created: new Date().toISOString().split("T")[0],
        month: currentMonth,
      };
      console.log(`    [ok] New active: ${newName} (${newId.slice(0, 12)}...)`);
    } else {
      console.log(`    [fail] Could not create: ${createResult.slice(0, 200)}`);
    }
  }

  console.log();
}

// prune old archives (older than 3 months)
console.log("Step 5: Pruning old archives...");
for (const [domain, cfg] of Object.entries(state.domains)) {
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  const cutoff = threeMonthsAgo.toISOString().slice(0, 7);

  const toKeep = [];
  for (const archive of cfg.archive_notebooks) {
    if (archive.month < cutoff) {
      console.log(`  [prune] ${archive.name} (${archive.month} < ${cutoff})`);
      if (!dryRun) {
        const deleteResult = nlmExec(`delete notebook ${archive.id} -y 2>/dev/null || echo "kept"`);
        if (!deleteResult.includes("kept")) {
          console.log(`    Deleted (already distilled into long-term)`);
        }
      }
    } else {
      toKeep.push(archive);
    }
  }
  cfg.archive_notebooks = toKeep;
}

state.pipeline.last_dream_cycle = new Date().toISOString();
writeState(state);

if (!anyRotated) {
  console.log("No rotation needed — all domains are current.");
}
console.log("\n=== Dream cycle complete ===");
