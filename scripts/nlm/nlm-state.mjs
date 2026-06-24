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
  if (!existsSync(STATE_PATH)) {
    console.error("State file not found:", STATE_PATH);
    process.exit(1);
  }
  return JSON.parse(readFileSync(STATE_PATH, "utf-8"));
}

function writeState(state) {
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + "\n", "utf-8");
}

function nlmExec(args) {
  try {
    return execSync(`${NLM} ${args} 2>&1`, {
      encoding: "utf-8",
      timeout: 60000,
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch (e) {
    return e.stdout || e.message;
  }
}

function getNotebookSourceCount(id) {
  const out = nlmExec(`notebook list`);
  try {
    const notebooks = JSON.parse(out.split("\n").filter((l) => !l.startsWith("│") && !l.startsWith("╭") && !l.startsWith("╰") && l.trim()).join("\n") || out);
    const nb = notebooks.find((n) => n.id === id);
    return nb ? nb.get?.("source_count") || nb.source_count || 0 : -1;
  } catch {
    return -1;
  }
}

function formatDate(d) {
  return d.toISOString().split("T")[0];
}

function getCurrentMonth() {
  return formatDate(new Date()).slice(0, 7);
}

const cmd = process.argv[2] || "status";
const args = process.argv.slice(3);

switch (cmd) {
  case "status": {
    const state = readState();
    console.log("=== NLM Memory State ===\n");

    for (const [domain, cfg] of Object.entries(state.domains)) {
      const active = cfg.active_notebook;
      console.log(`** ${cfg.label} (${domain}) **`);
      console.log(`  Active: ${active.name}`);
      console.log(`    ID: ${active.id}`);
      console.log(`    Month: ${active.month}`);
      console.log(`  Archives: ${cfg.archive_notebooks.length}`);
      for (const a of cfg.archive_notebooks) {
        console.log(`    - ${a.name} (${a.month})`);
      }
      const lt = cfg.long_term_notebook;
      console.log(`  Long-term: ${lt ? lt.name : "not created"}`);
      console.log();
    }

    console.log("** Pipeline **");
    console.log(`  Last daily: ${state.pipeline.last_daily_run || "never"}`);
    console.log(`  Last weekly: ${state.pipeline.last_weekly_run || "never"}`);
    console.log(`  Last dream: ${state.pipeline.last_dream_cycle || "never"}`);
    console.log(`  Last quarterly: ${state.pipeline.last_quarterly_dream || "never"}`);
    console.log(`  Sessions processed: ${state.pipeline.sessions_processed}`);
    break;
  }

  case "get-domain": {
    const tag = args[0];
    if (!tag) {
      console.error("Usage: nlm-state.mjs get-domain <tag>");
      process.exit(1);
    }
    const state = readState();
    for (const [domain, cfg] of Object.entries(state.domains)) {
      if (domain === tag || cfg.tags_match.some((t) => tag.includes(t))) {
        console.log(JSON.stringify({ domain, active_id: cfg.active_notebook.id }));
        process.exit(0);
      }
    }
    console.log(JSON.stringify({ domain: "system", active_id: state.domains.system.active_notebook.id }));
    break;
  }

  case "route-session": {
    const tags = args[0];
    if (!tags) {
      console.error("Usage: nlm-state.mjs route-session <tags>");
      process.exit(1);
    }
    const state = readState();
    const lower = tags.toLowerCase();

    let bestDomain = "system";
    let bestScore = 0;
    for (const [domain, cfg] of Object.entries(state.domains)) {
      const score = cfg.tags_match.filter((t) => lower.includes(t)).length;
      if (score > bestScore) {
        bestScore = score;
        bestDomain = domain;
      }
    }

    const nb = state.domains[bestDomain].active_notebook;
    console.log(JSON.stringify({
      domain: bestDomain,
      notebook_id: nb.id,
      notebook_name: nb.name,
      matched_tags: bestScore,
    }));
    break;
  }

  case "create-long-term": {
    const state = readState();
    for (const [domain, cfg] of Object.entries(state.domains)) {
      if (cfg.long_term_notebook) {
        console.log(`  [skip] ${cfg.label} — long-term already exists`);
        continue;
      }
      const name = `Long-Term — ${cfg.label}`;
      const out = nlmExec(`notebook create "${name}"`);
      const idMatch = out.match(/ID:\s*([\w-]+)/);
      if (idMatch) {
        const id = idMatch[1].trim();
        state.domains[domain].long_term_notebook = {
          id,
          name,
          created: formatDate(new Date()),
          quarterly_sources: 0,
        };
        nlmExec(`tag add ${id} --tags "long-term,${domain}"`);
        console.log(`  [ok] Created: ${name} (${id})`);
      } else {
        console.log(`  [fail] Could not create: ${name}`);
        console.log(`    Output: ${out.slice(0, 200)}`);
      }
    }
    writeState(state);
    break;
  }

  case "rotate": {
    const state = readState();
    const currentMonth = getCurrentMonth();

    for (const [domain, cfg] of Object.entries(state.domains)) {
      const active = cfg.active_notebook;
      if (active.month === currentMonth) {
        console.log(`  [skip] ${cfg.label} — already on ${currentMonth}`);
        continue;
      }

      const archiveName = `Archive — ${cfg.label} ${active.month}`;
      nlmExec(`notebook rename ${active.id} "${archiveName}"`);
      nlmExec(`tag remove ${active.id} --tags "active"`);
      nlmExec(`tag add ${active.id} --tags "archive,${domain}"`);

      cfg.archive_notebooks.push({
        id: active.id,
        name: archiveName,
        month: active.month,
      });

      const newName = `Clawver Memory — ${cfg.label} ${currentMonth}`;
      const out = nlmExec(`notebook create "${newName}"`);
      const idMatch = out.match(/ID:\s*([\w-]+)/);
      if (idMatch) {
        const newId = idMatch[1].trim();
        nlmExec(`tag add ${newId} --tags "active,${domain}"`);
        cfg.active_notebook = {
          id: newId,
          name: newName,
          created: formatDate(new Date()),
          month: currentMonth,
        };
        console.log(`  [ok] ${cfg.label}: archived ${archiveName}, created ${newName}`);
      } else {
        console.log(`  [fail] ${cfg.label}: archived but failed to create new notebook`);
      }
    }

    state.pipeline.last_dream_cycle = new Date().toISOString();
    writeState(state);
    break;
  }

  case "record-run": {
    const type = args[0];
    if (!type) {
      console.error("Usage: nlm-state.mjs record-run <daily|weekly|dream|quarterly>");
      process.exit(1);
    }
    const state = readState();
    const map = { daily: "last_daily_run", weekly: "last_weekly_run", dream: "last_dream_cycle", quarterly: "last_quarterly_dream" };
    if (!map[type]) {
      console.error("Unknown type:", type);
      process.exit(1);
    }
    state.pipeline[map[type]] = new Date().toISOString();
    writeState(state);
    console.log(`Recorded ${type} run at ${state.pipeline[map[type]]}`);
    break;
  }

  case "init": {
    const state = readState();
    for (const [domain, cfg] of Object.entries(state.domains)) {
      const id = cfg.active_notebook.id;
      nlmExec(`tag add ${id} --tags "active,${domain}"`);
      console.log(`  Tagged ${cfg.label} as active,${domain}`);
    }
    console.log("\nDone. Run 'create-long-term' next.");
    break;
  }

  default:
    console.log(`Usage: nlm-state.mjs <command>

Commands:
  status              Show current state of all notebooks
  get-domain <tag>    Find which domain a tag belongs to
  route-session <t>   Route a session to the right notebook
  init                Tag existing active notebooks
  create-long-term    Create long-term notebooks for each domain
  rotate              Archive current month, create new active
  record-run <type>   Record a pipeline run timestamp

State file: memory/nlm-state.json`);
}
