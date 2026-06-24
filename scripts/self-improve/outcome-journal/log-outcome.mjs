#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, resolve } from "path";

const PROJECT_ROOT = resolve(import.meta.dirname, "../../..");
const JOURNAL_PATH = join(PROJECT_ROOT, "memory/outcome-journal.md");
const CORRECTIONS_PATH = join(PROJECT_ROOT, "memory/corrections.md");

const JOURNAL_MAX_DAYS = 30;
const CORRECTIONS_MAX_DAYS = 7;
const CORRECTIONS_MAX_ENTRIES = 10;

const args = process.argv.slice(2);
const command = args[0];

function logOutcome() {
  const task = args[1];
  const outcome = args[2];
  const correction = args[3] || "";
  const agent = args[4] || "kestrel";

  if (!task || !outcome) {
    console.error("Usage: node log-outcome.mjs log <task> <success|corrected|failed|partial> [correction] [agent]");
    process.exit(1);
  }

  const date = new Date().toISOString().split("T")[0];
  const entry = `${date} | ${agent} | ${task} | ${outcome}${correction ? ` | ${correction}` : ""}`;

  let content = readFileSync(JOURNAL_PATH, "utf-8");
  const sectionMarker = `## ${date.slice(0, 7)}`;
  if (content.includes(sectionMarker)) {
    content = content.replace(sectionMarker, `${sectionMarker}\n${entry}`);
  } else {
    content += `\n${sectionMarker}\n${entry}\n`;
  }
  writeFileSync(JOURNAL_PATH, content);

  if (correction && (outcome === "corrected" || outcome === "failed")) {
    let corr = readFileSync(CORRECTIONS_PATH, "utf-8");
    const corrMarker = "## Active Corrections";
    const newEntry = `\n[${date}] ${correction}`;
    corr = corr.replace(corrMarker, `${corrMarker}${newEntry}`);
    corr = pruneCorrections(corr);
    writeFileSync(CORRECTIONS_PATH, corr);
  }

  console.log(`Logged: ${entry}`);
}

function pruneCorrections(content) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - CORRECTIONS_MAX_DAYS);
  const cutoffStr = cutoff.toISOString().split("T")[0];

  const marker = "## Active Corrections";
  const archiveMarker = "## Archived";
  const parts = content.split(marker);
  if (parts.length < 2) return content;

  const activeSection = parts[1].split(archiveMarker)[0];
  const lines = activeSection.split("\n").filter((l) => l.match(/^\[(\d{4}-\d{2}-\d{2})\]/));

  const kept = lines
    .filter((l) => {
      const match = l.match(/^\[(\d{4}-\d{2}-\d{2})\]/);
      return match && match[1] >= cutoffStr;
    })
    .slice(-CORRECTIONS_MAX_ENTRIES);

  const header = parts[0] + marker;
  const rest = parts[1].includes(archiveMarker) ? archiveMarker + parts[1].split(archiveMarker).slice(1).join(archiveMarker) : archiveMarker;

  let result = header;
  if (kept.length > 0) {
    result += "\n" + kept.join("\n") + "\n";
  } else {
    result += "\n*None.*\n";
  }
  result += "\n" + rest;
  return result;
}

function pruneJournal() {
  if (!existsSync(JOURNAL_PATH)) return;
  const content = readFileSync(JOURNAL_PATH, "utf-8");
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - JOURNAL_MAX_DAYS);
  const cutoffStr = cutoff.toISOString().split("T")[0];

  const headerEnd = content.indexOf("## 2026");
  if (headerEnd === -1) return;

  const header = content.slice(0, headerEnd);
  const entries = content.slice(headerEnd).split("\n");

  const kept = entries.filter((l) => {
    if (!l.includes(" | ")) return l.trim().length > 0;
    const dateMatch = l.match(/^(\d{4}-\d{2}-\d{2})/);
    if (!dateMatch) return true;
    return dateMatch[1] >= cutoffStr;
  });

  writeFileSync(JOURNAL_PATH, header + kept.join("\n") + "\n");
  console.log(`Pruned outcome journal to last ${JOURNAL_MAX_DAYS} days`);
}

function summarize() {
  if (!existsSync(JOURNAL_PATH)) {
    console.log("No outcome journal found.");
    return;
  }

  const content = readFileSync(JOURNAL_PATH, "utf-8");
  const lines = content.split("\n").filter((l) => l.includes(" | ") && !l.startsWith("#") && !l.startsWith("*") && !l.startsWith("`"));

  const stats = { success: 0, corrected: 0, failed: 0, partial: 0 };
  const corrections = [];
  const recentLines = lines.slice(-50);

  for (const line of recentLines) {
    const parts = line.split(" | ").map((s) => s.trim());
    if (parts.length >= 4) {
      const outcome = parts[3];
      if (stats[outcome] !== undefined) stats[outcome]++;
      if ((outcome === "corrected" || outcome === "failed") && parts[4]) {
        corrections.push(parts[4]);
      }
    }
  }

  const total = Object.values(stats).reduce((a, b) => a + b, 0);
  console.log(`\n=== Outcome Summary (last ${total} tasks) ===`);
  console.log(`Success: ${stats.success} (${total ? Math.round((stats.success / total) * 100) : 0}%)`);
  console.log(`Corrected: ${stats.corrected} (${total ? Math.round((stats.corrected / total) * 100) : 0}%)`);
  console.log(`Failed: ${stats.failed} (${total ? Math.round((stats.failed / total) * 100) : 0}%)`);
  console.log(`Partial: ${stats.partial} (${total ? Math.round((stats.partial / total) * 100) : 0}%)`);

  if (corrections.length > 0) {
    console.log(`\n=== Recent Corrections ===`);
    corrections.slice(-10).forEach((c) => console.log(`- ${c}`));
  }
}

function dumpJson() {
  if (!existsSync(JOURNAL_PATH)) {
    console.log("[]");
    return;
  }

  const content = readFileSync(JOURNAL_PATH, "utf-8");
  const lines = content.split("\n").filter((l) => l.includes(" | "));

  const entries = lines.map((line) => {
    const parts = line.split(" | ").map((s) => s.trim());
    return {
      date: parts[0],
      agent: parts[1] || "",
      task: parts[2] || "",
      outcome: parts[3] || "",
      correction: parts[4] || "",
    };
  });

  console.log(JSON.stringify(entries, null, 2));
}

if (command === "log") {
  logOutcome();
} else if (command === "summary") {
  summarize();
} else if (command === "json") {
  dumpJson();
} else if (command === "prune") {
  pruneJournal();
  if (existsSync(CORRECTIONS_PATH)) {
    const corr = readFileSync(CORRECTIONS_PATH, "utf-8");
    writeFileSync(CORRECTIONS_PATH, pruneCorrections(corr));
    console.log(`Pruned corrections to last ${CORRECTIONS_MAX_DAYS} days (max ${CORRECTIONS_MAX_ENTRIES})`);
  }
} else {
  console.log("Self-Improvement Outcome Journal");
  console.log("");
  console.log("Usage:");
  console.log("  node log-outcome.mjs log <task> <success|corrected|failed|partial> [correction] [agent]");
  console.log("  node log-outcome.mjs summary");
  console.log("  node log-outcome.mjs json");
  console.log("  node log-outcome.mjs prune   — prune both files to size limits");
}
