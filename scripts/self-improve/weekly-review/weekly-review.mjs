#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, resolve } from "path";
import { execSync } from "child_process";

const PROJECT_ROOT = resolve(import.meta.dirname, "../../..");
const EVALS_PATH = join(PROJECT_ROOT, "memory/behavior-evals.md");
const SCORES_PATH = join(PROJECT_ROOT, "memory/eval-scores.md");
const CORRECTIONS_PATH = join(PROJECT_ROOT, "memory/corrections.md");
const OUTCOME_PATH = join(PROJECT_ROOT, "memory/outcome-journal.md");

const args = process.argv.slice(2);
const command = args[0];

function getWeekOutcomes() {
  if (!existsSync(OUTCOME_PATH)) return [];
  const content = readFileSync(OUTCOME_PATH, "utf-8");
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);
  const cutoffStr = cutoff.toISOString().split("T")[0];
  return content
    .split("\n")
    .filter((l) => l.includes(" | ") && !l.startsWith("#") && !l.startsWith("*") && !l.startsWith("`"))
    .map((l) => l.split(" | ").map((s) => s.trim()))
    .filter((p) => p.length >= 4 && p[0] >= cutoffStr)
    .map((p) => ({ date: p[0], agent: p[1], task: p[2], outcome: p[3], correction: p[4] || "" }));
}

function getWeekCorrections() {
  if (!existsSync(CORRECTIONS_PATH)) return [];
  const content = readFileSync(CORRECTIONS_PATH, "utf-8");
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);
  const cutoffStr = cutoff.toISOString().split("T")[0];
  return content
    .split("\n")
    .filter((l) => l.match(/^\[(\d{4}-\d{2}-\d{2})\]/))
    .filter((l) => {
      const match = l.match(/^\[(\d{4}-\d{2}-\d{2})\]/);
      return match && match[1] >= cutoffStr;
    });
}

function parseEvals() {
  if (!existsSync(EVALS_PATH)) return [];
  const content = readFileSync(EVALS_PATH, "utf-8");
  return content
    .split("\n")
    .filter((l) => l.match(/^\d+\.\s+\*\*(\w+)\*\*/))
    .map((l) => {
      const match = l.match(/^\d+\.\s+\*\*(\w+)\*\*\s+—\s+(.+)$/);
      return match ? { id: match[1], question: match[2] } : null;
    })
    .filter(Boolean);
}

function scoreEvals(outcomes, corrections, evals) {
  const scores = {};
  for (const e of evals) {
    let pass = true;
    let reason = "";

    switch (e.id) {
      case "ACKNOWLEDGE_FIRST":
        if (corrections.some((c) => c.toLowerCase().includes("acknowledge") || c.toLowerCase().includes("silent"))) {
          pass = false;
          reason = "Correction found about acknowledgment";
        }
        break;
      case "UNDER_4_LINES":
        if (corrections.some((c) => c.toLowerCase().includes("verbose") || c.toLowerCase().includes("too long") || c.toLowerCase().includes("wall of text"))) {
          pass = false;
          reason = "Correction found about verbosity";
        }
        break;
      case "NO_FILLER":
        if (corrections.some((c) => c.toLowerCase().includes("filler"))) {
          pass = false;
          reason = "Filler phrases detected";
        }
        break;
      case "EXECUTED_GREEN_ZONE":
        if (outcomes.some((o) => o.outcome === "corrected" && o.correction.toLowerCase().includes("ask permission"))) {
          pass = false;
          reason = "Should have executed without asking";
        }
        break;
      case "ACTIVE_TASKS_UPDATED":
        if (corrections.some((c) => c.toLowerCase().includes("active-tasks") || c.toLowerCase().includes("update task"))) {
          pass = false;
          reason = "Missed active-tasks.md update";
        }
        break;
      case "PLATFORM_FORMAT":
        if (corrections.some((c) => c.toLowerCase().includes("format") || c.toLowerCase().includes("markdown table"))) {
          pass = false;
          reason = "Platform formatting issue";
        }
        break;
      case "DIFF_SHOWN":
        if (corrections.some((c) => c.toLowerCase().includes("diff") || c.toLowerCase().includes("critique"))) {
          pass = false;
          reason = "Forgot to show diff";
        }
        break;
      case "LINT_PASSED":
        if (corrections.some((c) => c.toLowerCase().includes("lint") || c.toLowerCase().includes("typecheck"))) {
          pass = false;
          reason = "Forgot to run lint/typecheck";
        }
        break;
      default:
        pass = true;
    }

    scores[e.id] = { pass, reason };
  }
  return scores;
}

function pruneFiles() {
  try {
    execSync("node scripts/self-improve/outcome-journal/log-outcome.mjs prune", {
      cwd: PROJECT_ROOT,
      stdio: "pipe",
    });
    console.log(`\nPruned outcome journal + corrections to size limits.`);
  } catch (e) {
    console.error("Prune failed:", e.message);
  }
}

function run() {
  const outcomes = getWeekOutcomes();
  const corrections = getWeekCorrections();
  const evals = parseEvals();

  const total = outcomes.length;
  const successCount = outcomes.filter((o) => o.outcome === "success").length;
  const correctedCount = outcomes.filter((o) => o.outcome === "corrected").length;
  const failedCount = outcomes.filter((o) => o.outcome === "failed").length;

  console.log(`\n========================================`);
  console.log(`Weekly Self-Review — ${new Date().toISOString().split("T")[0]}`);
  console.log(`========================================\n`);

  console.log(`## Outcome Stats`);
  console.log(`- Tasks: ${total}`);
  console.log(`- Success: ${successCount} (${total ? Math.round((successCount / total) * 100) : 0}%)`);
  console.log(`- Corrected: ${correctedCount}`);
  console.log(`- Failed: ${failedCount}`);
  console.log(`- Corrections logged: ${corrections.length}\n`);

  if (evals.length === 0) {
    console.log("No behavior evals defined. Nothing to score.");
    pruneFiles();
    return;
  }

  const scores = scoreEvals(outcomes, corrections, evals);
  const passed = Object.values(scores).filter((s) => s.pass).length;
  const totalEvals = evals.length;
  const scorePercent = Math.round((passed / totalEvals) * 100);

  console.log(`## Behavior Eval Scores: ${passed}/${totalEvals} (${scorePercent}%)\n`);

  const failing = [];
  for (const [id, result] of Object.entries(scores)) {
    const icon = result.pass ? "PASS" : "FAIL";
    console.log(`  ${icon} ${id}${result.reason ? ` — ${result.reason}` : ""}`);
    if (!result.pass) {
      failing.push(id);
    }
  }

  console.log(`\n`);

  if (scorePercent < 75) {
    console.log(`**SCORE BELOW 75% — Autoresearch recommended on failing evals.**`);
  } else if (scorePercent < 90) {
    console.log(`**Score in improvement zone. Consider targeted AGENTS.md mutations for failing evals.**`);
  } else {
    console.log(`**Score healthy. No action needed this week.**`);
  }

  const dateStr = new Date().toISOString().split("T")[0];
  const row = `| ${dateStr} | ${scorePercent}% | ${passed} | ${totalEvals} | ${failing.join(", ") || "none"} | - | - |`;

  if (existsSync(SCORES_PATH)) {
    let content = readFileSync(SCORES_PATH, "utf-8");
    const pendingRow = "| *First review pending";
    if (content.includes(pendingRow)) {
      content = content.replace(/\| \*First review pending.*\|/g, row);
    } else {
      const headerEnd = content.indexOf("|------|");
      const nextLine = content.indexOf("\n", headerEnd + 1);
      content = content.slice(0, nextLine + 1) + row + "\n" + content.slice(nextLine + 1);
    }
    writeFileSync(SCORES_PATH, content);
    console.log(`\nScore row written to eval-scores.md`);
  }

  const mutationSuggestions = failing.map((id) => {
    const evalDef = evals.find((e) => e.id === id);
    const result = scores[id];
    return `- **${id}**: ${evalDef?.question || ""} — Fix: ${result.reason}`;
  });

  if (mutationSuggestions.length > 0) {
    console.log(`\n## Suggested AGENTS.md Mutations\n${mutationSuggestions.join("\n")}`);
  }

  console.log(`\n## Next Steps`);
  if (failing.length > 0) {
    console.log(`1. Address the ${failing.length} failing evals above`);
    console.log(`2. Run \`node behavior-eval.mjs prompt\` to generate a detailed review prompt`);
    console.log(`3. Feed that prompt to autoresearch for automated prompt optimization`);
  } else {
    console.log(`- No failing evals. Keep doing what works.`);
  }

  if (corrections.length > 0) {
    console.log(`\n## Corrections to distill into MEMORY.md`);
    for (const c of corrections) {
      console.log(`  ${c}`);
    }
  }

  pruneFiles();
}

function scoreOnly() {
  const outcomes = getWeekOutcomes();
  const corrections = getWeekCorrections();
  const evals = parseEvals();
  const scores = scoreEvals(outcomes, corrections, evals);
  const passed = Object.values(scores).filter((s) => s.pass).length;
  console.log(JSON.stringify({ passed, total: evals.length, score: Math.round((passed / evals.length) * 100), failing: Object.entries(scores).filter(([, s]) => !s.pass).map(([id]) => id) }));
}

if (command === "run") {
  run();
} else if (command === "score") {
  scoreOnly();
} else {
  console.log("Weekly Self-Review");
  console.log("");
  console.log("Usage:");
  console.log("  node weekly-review.mjs run    — Run full weekly review + prune");
  console.log("  node weekly-review.mjs score  — Output score as JSON");
}
