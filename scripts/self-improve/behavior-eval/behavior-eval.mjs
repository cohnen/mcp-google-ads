#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, resolve } from "path";

const PROJECT_ROOT = resolve(import.meta.dirname, "../../..");
const EVALS_PATH = join(PROJECT_ROOT, "memory/behavior-evals.md");
const SCORES_PATH = join(PROJECT_ROOT, "memory/eval-scores.md");
const CORRECTIONS_PATH = join(PROJECT_ROOT, "memory/corrections.md");
const JOURNAL_PATH = join(PROJECT_ROOT, "memory/outcome-journal.md");

const args = process.argv.slice(2);
const command = args[0];

function parseEvals() {
  if (!existsSync(EVALS_PATH)) return [];
  const content = readFileSync(EVALS_PATH, "utf-8");
  const evals = [];
  const lines = content.split("\n");
  for (const line of lines) {
    const match = line.match(/^\d+\.\s+\*\*(\w+)\*\*\s+—\s+(.+)$/);
    if (match) {
      evals.push({ id: match[1], question: match[2] });
    }
  }
  return evals;
}

function getRecentCorrections(days = 7) {
  if (!existsSync(CORRECTIONS_PATH)) return [];
  const content = readFileSync(CORRECTIONS_PATH, "utf-8");
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split("T")[0];

  const corrections = [];
  const lines = content.split("\n");
  for (const line of lines) {
    const match = line.match(/^\[(\d{4}-\d{2}-\d{2})\]\s+(.+):\s+(.+)\s+→\s+(.+)$/);
    if (match && match[1] >= cutoffStr) {
      corrections.push({
        date: match[1],
        category: match[2],
        lesson: match[3],
        rule: match[4],
      });
    }
  }
  return corrections;
}

function getRecentOutcomes(days = 7) {
  if (!existsSync(JOURNAL_PATH)) return [];
  const content = readFileSync(JOURNAL_PATH, "utf-8");
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split("T")[0];

  const outcomes = [];
  const lines = content.split("\n").filter((l) => l.includes(" | "));
  for (const line of lines) {
    const parts = line.split(" | ").map((s) => s.trim());
    if (parts.length >= 4 && parts[0] >= cutoffStr) {
      outcomes.push({
        date: parts[0],
        agent: parts[1],
        task: parts[2],
        outcome: parts[3],
        correction: parts[4] || "",
      });
    }
  }
  return outcomes;
}

function generateReviewPrompt() {
  const evals = parseEvals();
  const corrections = getRecentCorrections(7);
  const outcomes = getRecentOutcomes(7);

  const total = outcomes.length;
  const successCount = outcomes.filter((o) => o.outcome === "success").length;
  const correctedCount = outcomes.filter((o) => o.outcome === "corrected").length;
  const failedCount = outcomes.filter((o) => o.outcome === "failed").length;
  const successRate = total > 0 ? Math.round((successCount / total) * 100) : 0;

  let prompt = `# Weekly Self-Review — ${new Date().toISOString().split("T")[0]}\n\n`;

  prompt += `## Outcome Stats (Last 7 Days)\n`;
  prompt += `- Total tasks: ${total}\n`;
  prompt += `- Success: ${successCount} (${successRate}%)\n`;
  prompt += `- Corrected: ${correctedCount}\n`;
  prompt += `- Failed: ${failedCount}\n\n`;

  if (corrections.length > 0) {
    prompt += `## Corrections This Week\n`;
    for (const c of corrections) {
      prompt += `- [${c.category}] ${c.lesson} → ${c.rule}\n`;
    }
    prompt += `\n`;
  }

  prompt += `## Behavior Evals to Score (${evals.length} total)\n\n`;
  prompt += `Score each eval based on the outcomes above. For each:\n`;
  prompt += `1. Did the agent consistently pass this eval in the last 7 days?\n`;
  prompt += `2. If not, what pattern caused failures?\n\n`;

  for (const e of evals) {
    prompt += `- **${e.id}**: ${e.question}\n`;
  }

  prompt += `\n## Instructions\n`;
  prompt += `1. Score each eval as PASS or FAIL based on the evidence above\n`;
  prompt += `2. Calculate overall score (passes / total)\n`;
  prompt += `3. For any FAIL, propose ONE specific AGENTS.md mutation that would fix it\n`;
  prompt += `4. If score < 75%, flag for autoresearch\n`;
  prompt += `5. Output the scores table row for eval-scores.md\n`;

  return prompt;
}

function listEvals() {
  const evals = parseEvals();
  console.log(`Found ${evals.length} behavior evals:\n`);
  for (const e of evals) {
    console.log(`  ${e.id}: ${e.question}`);
  }
}

function showStats() {
  const outcomes = getRecentOutcomes(7);
  const corrections = getRecentCorrections(7);

  console.log(`\n=== Self-Improvement Stats (Last 7 Days) ===`);
  console.log(`Tasks completed: ${outcomes.length}`);
  console.log(`Corrections logged: ${corrections.length}`);
  console.log(`Behavior evals defined: ${parseEvals().length}`);

  if (outcomes.length > 0) {
    const byOutcome = {};
    for (const o of outcomes) {
      byOutcome[o.outcome] = (byOutcome[o.outcome] || 0) + 1;
    }
    console.log(`\nOutcome breakdown:`);
    for (const [k, v] of Object.entries(byOutcome)) {
      console.log(`  ${k}: ${v}`);
    }
  }

  if (corrections.length > 0) {
    const byCategory = {};
    for (const c of corrections) {
      byCategory[c.category] = (byCategory[c.category] || 0) + 1;
    }
    console.log(`\nCorrection categories:`);
    for (const [k, v] of Object.entries(byCategory)) {
      console.log(`  ${k}: ${v}`);
    }
  }
}

if (command === "prompt") {
  console.log(generateReviewPrompt());
} else if (command === "list") {
  listEvals();
} else if (command === "stats") {
  showStats();
} else {
  console.log("Behavior Eval System");
  console.log("");
  console.log("Usage:");
  console.log("  node behavior-eval.mjs prompt   — Generate weekly review prompt");
  console.log("  node behavior-eval.mjs list     — List all behavior evals");
  console.log("  node behavior-eval.mjs stats    — Show recent stats");
}
