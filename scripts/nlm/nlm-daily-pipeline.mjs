#!/usr/bin/env node

import Database from "better-sqlite3";
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { execSync } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = "/Users/clawdbot/clawd";
const SOURCES_DIR = join(ROOT, "memory", "nlm-sources");
const STATE_PATH = join(ROOT, "memory", "nlm-state.json");
const DB_PATH = join(SOURCES_DIR, "nlm-tracking.db");
const NLM = process.env.NLM || "/Users/clawdbot/.local/bin/nlm";
const KIMAKI_DB = "/Users/clawdbot/.kimaki/discord-sessions.db";
const CLEANER = join(ROOT, "scripts", "clean-session-for-nlm.mjs");
const KIMAKI_BIN = "/Users/clawdbot/.kimaki/bin/kimaki";
const MAX_CHARS_PER_PACK = 45000;
const BATCH_SIZE = 20;

// === DB LAYER ===

function openDB() {
  mkdirSync(SOURCES_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("strict_mode = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      session_id   TEXT PRIMARY KEY,
      status       TEXT NOT NULL DEFAULT 'discovered' CHECK (status IN ('discovered', 'cleaned', 'uploaded', 'failed', 'empty')),
      char_count   INTEGER DEFAULT 0,
      line_count   INTEGER DEFAULT 0,
      content_hash TEXT,
      domain       TEXT,
      notebook_id  TEXT,
      nlm_pack     TEXT,
      error        TEXT,
      discovered_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      cleaned_at    TEXT,
      uploaded_at   TEXT,
      updated_at    TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
    CREATE INDEX IF NOT EXISTS idx_sessions_domain ON sessions(domain);

    CREATE TABLE IF NOT EXISTS packs (
      pack_id      TEXT PRIMARY KEY,
      notebook_id  TEXT NOT NULL,
      domain       TEXT NOT NULL,
      session_ids  TEXT NOT NULL,
      char_count   INTEGER DEFAULT 0,
      session_count INTEGER DEFAULT 0,
      uploaded     INTEGER DEFAULT 0,
      uploaded_at  TEXT,
      created_at   TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS pipeline_runs (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at   TEXT NOT NULL,
      finished_at  TEXT,
      status       TEXT NOT NULL DEFAULT 'running',
      discovered   INTEGER DEFAULT 0,
      cleaned      INTEGER DEFAULT 0,
      uploaded     INTEGER DEFAULT 0,
      failed       INTEGER DEFAULT 0,
      error        TEXT
    );
  `);
  return db;
}

// === HELPERS ===

function readState() {
  return JSON.parse(readFileSync(STATE_PATH, "utf-8"));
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

function run(cmd) {
  try {
    return execSync(cmd, {
      encoding: "utf-8",
      timeout: 300000,
      maxBuffer: 50 * 1024 * 1024,
      cwd: ROOT,
      shell: "/bin/zsh",
      env: { ...process.env, PATH: process.env.PATH + ":/Users/clawdbot/.kimaki/bin" },
    });
  } catch (e) {
    return (e.stdout || "") + (e.stderr || "");
  }
}

function hashContent(content) {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const chr = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return hash.toString(36);
}

function routeSession(tags, state) {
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
  return { domain: bestDomain, notebook_id: state.domains[bestDomain].active_notebook.id };
}

// === PIPELINE ===

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const resummarize = args.includes("--resummarize");

  const db = openDB();
  const runRow = db.prepare(
    "INSERT INTO pipeline_runs (started_at) VALUES (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))"
  ).run();

  const log = (msg) => console.log(msg);

  log("=== NLM Daily Pipeline ===");
  log(`Time: ${new Date().toISOString()}`);
  if (dryRun) log("[DRY RUN]");
  if (resummarize) log("[RESUMMARIZE]");
  log("");

  const state = readState();

  // ── PHASE 1: DISCOVER ──────────────────────────────────────

  log("Phase 1: Discovering sessions...");

  let sessionsRaw;
  try {
    sessionsRaw = execSync(
      `sqlite3 "${KIMAKI_DB}" "SELECT session_id FROM thread_sessions ORDER BY created_at DESC LIMIT 200"`,
      { encoding: "utf-8", timeout: 10000 }
    );
  } catch {
    log("  DB query failed, falling back to kimaki CLI...");
    sessionsRaw = run(`${KIMAKI_BIN} session list`);
  }

  const sessionIds = [];
  for (const line of sessionsRaw.split("\n")) {
    const match = line.match(/^(ses_[a-zA-Z0-9]+)/);
    if (match) sessionIds.push(match[1]);
  }

  if (sessionIds.length === 0) {
    log("No sessions found.");
    process.exit(0);
  }

  const insertDiscovery = db.prepare(`
    INSERT OR IGNORE INTO sessions (session_id, status) VALUES (?, 'discovered')
  `);

  let newCount = 0;
  const insertMany = db.transaction((ids) => {
    for (const id of ids) {
      const changes = insertDiscovery.run(id).changes;
      newCount += changes;
    }
  });
  insertMany(sessionIds);

  const stats = {
    discovered: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'discovered'").get()["COUNT(*)"],
    cleaned: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'cleaned'").get()["COUNT(*)"],
    uploaded: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'uploaded'").get()["COUNT(*)"],
    failed: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'failed'").get()["COUNT(*)"],
    empty: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'empty'").get()["COUNT(*)"],
  };

  log(`  DB: ${sessionIds.length} in DB, ${newCount} new discovered`);
  log(`  Tracking: ${stats.discovered} discovered | ${stats.cleaned} cleaned | ${stats.uploaded} uploaded | ${stats.failed} failed | ${stats.empty} empty`);

  // ── PHASE 2: CLEAN (discovered → cleaned|empty|failed) ──────
  // Only clean if no cleaned sessions are waiting for upload

  const needsClean = resummarize
    ? db.prepare("SELECT session_id FROM sessions WHERE status NOT IN ('empty') ORDER BY discovered_at DESC LIMIT ?").all(BATCH_SIZE)
    : db.prepare("SELECT session_id FROM sessions WHERE status IN ('discovered', 'failed') ORDER BY discovered_at DESC LIMIT ?").all(BATCH_SIZE);

  if (stats.cleaned === 0 && needsClean.length === 0) {
    log("\nNothing to process.");
    db.prepare("UPDATE pipeline_runs SET finished_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), status = 'complete', discovered = ?, cleaned = 0, uploaded = 0").run(newCount);
    db.close();
    return;
  }

  let cleanedThisRun = 0;

  if (stats.cleaned === 0) {
    log(`\nPhase 2: Cleaning ${needsClean.length} sessions...`);
  } else {
    log(`\nPhase 2: Skipping clean — ${stats.cleaned} sessions already cleaned and waiting for upload`);
  }

  const markCleaned = db.prepare(`
    UPDATE sessions SET
      status = 'cleaned',
      char_count = ?,
      line_count = ?,
      content_hash = ?,
      cleaned_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'),
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE session_id = ?
  `);

  const markEmpty = db.prepare(`
    UPDATE sessions SET
      status = 'empty',
      char_count = 0,
      line_count = 0,
      cleaned_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'),
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE session_id = ?
  `);

  const markFailed = db.prepare(`
    UPDATE sessions SET
      status = 'failed',
      error = ?,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE session_id = ?
  `);

  if (stats.cleaned === 0 && needsClean.length > 0) {
    for (const { session_id } of needsClean) {
      log(`  ${session_id.slice(0, 20)}...`);

      const sessionContent = run(`${KIMAKI_BIN} session read ${session_id} 2>/dev/null`);

      if (!sessionContent || sessionContent.length < 100) {
        log("    → empty");
        markEmpty.run(session_id);
        continue;
      }

      const lineCount = sessionContent.split("\n").length;
      const hash = hashContent(sessionContent);

      const existing = db.prepare("SELECT content_hash, line_count, status FROM sessions WHERE session_id = ?").get(session_id);
      if (existing && existing.status === 'uploaded' && existing.content_hash === hash) {
        log(`    → unchanged (${lineCount} lines, same hash)`);
        continue;
      }

      const tmpFile = `/tmp/nlm-session-${session_id}.md`;
      writeFileSync(tmpFile, sessionContent, "utf-8");

      try {
        const cleanOutput = run(`node ${CLEANER} ${tmpFile} 2>&1`);
        const cleanLine = cleanOutput.split("\n")[0];
        log(`    → cleaned (${lineCount} lines) ${cleanLine}`);

        // Find the cleaned file the cleaner produced
        const cleanedName = cleanLine.match(/Cleaned:\s+(\S+\.md)/)?.[1];
        if (cleanedName) {
          const srcPath = join(SOURCES_DIR, cleanedName);
          if (existsSync(srcPath)) {
            // Prepend session_id to filename so Phase 3 can find it
            const newFile = `${session_id}__${cleanedName}`;
            const newContent = readFileSync(srcPath, "utf-8");
            writeFileSync(join(SOURCES_DIR, newFile), newContent, "utf-8");
            unlinkSync(srcPath);
          }
        }

        markCleaned.run(sessionContent.length, lineCount, hash, session_id);
        cleanedThisRun++;
      } catch (e) {
        log(`    → failed: ${e.message?.slice(0, 80)}`);
        markFailed.run(e.message?.slice(0, 200), session_id);
      }

      try { unlinkSync(tmpFile); } catch {}
    }
  }

  // ── PHASE 3: ROUTE + PACK (cleaned → uploaded) ──────────────

  const cleanedFiles = readdirSync(SOURCES_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("packed-") && !f.startsWith("."));

  if (cleanedFiles.length === 0) {
    log("\nNo cleaned files to upload.");
    db.prepare("UPDATE pipeline_runs SET finished_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), status = 'complete', discovered = ?, cleaned = ?").run(newCount, cleanedThisRun);
    db.close();
    return;
  }

  log(`\nPhase 3: Routing + uploading ${cleanedFiles.length} files...`);

  // Route each file to a domain
  const routed = {};
  for (const file of cleanedFiles) {
    const content = readFileSync(join(SOURCES_DIR, file), "utf-8");
    const tagLine = content.split("\n").find((l) => l.startsWith("tags:")) || "";
    const { domain, notebook_id } = routeSession(tagLine, state);

    const idMatch = file.match(/^(ses_[a-zA-Z0-9]+)__/);
    const sessionId = idMatch ? idMatch[1] : null;

    if (!routed[domain]) routed[domain] = { notebook_id, files: [], sessions: [] };
    routed[domain].files.push({ name: file, content, sessionId });
    routed[domain].sessions.push(sessionId);
  }

  let uploadedThisRun = 0;

  for (const [domain, { notebook_id, files, sessions }] of Object.entries(routed)) {
    const totalChars = files.reduce((s, f) => s + f.content.length, 0);
    log(`\n  ${domain}: ${files.length} files, ${totalChars.toLocaleString()} chars → ${notebook_id.slice(0, 12)}...`);

    // Build packs
    const packs = [];
    let currentPack = [];
    let currentSize = 0;

    for (const file of files) {
      if (currentSize + file.content.length > MAX_CHARS_PER_PACK && currentPack.length > 0) {
        packs.push([...currentPack]);
        currentPack = [];
        currentSize = 0;
      }
      currentPack.push(file);
      currentSize += file.content.length;
    }
    if (currentPack.length > 0) packs.push(currentPack);

    for (let i = 0; i < packs.length; i++) {
      const pack = packs[i];
      const combined = pack.map((f) => f.content).join("\n\n---\n\n");
      const packId = `${domain}-${new Date().toISOString().split("T")[0]}-p${i + 1}`;
      const title = packs.length === 1
        ? `Daily Pack: ${new Date().toISOString().split("T")[0]} (${pack.length} sessions)`
        : `Daily Pack: ${new Date().toISOString().split("T")[0]} part ${i + 1} (${pack.length} sessions)`;

      if (dryRun) {
        log(`    [DRY RUN] Would upload: "${title}" (${combined.length.toLocaleString()} chars)`);
        continue;
      }

      const tmpPack = `/tmp/nlm-pack-${packId}.md`;
      writeFileSync(tmpPack, combined, "utf-8");
      const result = nlmExec(`source add ${notebook_id} --text "$(cat ${tmpPack})" --title "${title}"`);
      const ok = result.includes("✓");
      log(`    ${ok ? "[ok]" : "[fail]"} ${title}`);

      if (ok) {
        const sessionIds = pack.map((f) => f.sessionId);
        const now = new Date().toISOString();

        // Record the pack
        db.prepare(`
          INSERT OR REPLACE INTO packs (pack_id, notebook_id, domain, session_ids, char_count, session_count, uploaded, uploaded_at)
          VALUES (?, ?, ?, ?, ?, ?, 1, ?)
        `).run(packId, notebook_id, domain, JSON.stringify(sessionIds), combined.length, sessionIds.length, now);

        // Mark each session as uploaded
        const markUploaded = db.prepare(`
          UPDATE sessions SET
            status = 'uploaded',
            domain = ?,
            notebook_id = ?,
            nlm_pack = ?,
            uploaded_at = ?,
            updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
          WHERE session_id = ?
        `);

        for (const sid of sessionIds) {
          markUploaded.run(domain, notebook_id, packId, now, sid);
        }

        uploadedThisRun += sessionIds.length;
      }

      try { unlinkSync(tmpPack); } catch {}
    }
  }

  // ── PHASE 4: CLEANUP ────────────────────────────────────────

  if (!dryRun) {
    const toDelete = readdirSync(SOURCES_DIR).filter((f) => f.endsWith(".md") && !f.startsWith("packed-") && !f.startsWith("."));
    for (const f of toDelete) {
      try { unlinkSync(join(SOURCES_DIR, f)); } catch {}
    }
    if (toDelete.length > 0) log(`\n  Cleaned up ${toDelete.length} source files`);
  }

  // ── PHASE 4.5: MERGE EMOTIONAL PHRASES ──────────────────────
  if (!dryRun) {
    const phrasesFile = join(SOURCES_DIR, "_emotional-phrases.json");
    const triggersFile = join(ROOT, "memory", "emotional-triggers.json");
    if (existsSync(phrasesFile)) {
      try {
        const extracted = JSON.parse(readFileSync(phrasesFile, "utf-8"));
        let triggers = { elation: [], frustration: [], correction: [], _meta: {} };
        if (existsSync(triggersFile)) {
          triggers = JSON.parse(readFileSync(triggersFile, "utf-8"));
        }
        let newPhrases = 0;
        for (const p of (extracted.elation || [])) {
          if (!triggers.elation.includes(p)) {
            triggers.elation.push(p);
            newPhrases++;
          }
        }
        for (const p of (extracted.frustration || [])) {
          if (!triggers.frustration.includes(p)) {
            triggers.frustration.push(p);
            newPhrases++;
          }
        }
        if (newPhrases > 0) {
          triggers._meta = triggers._meta || {};
          triggers._meta.last_updated = new Date().toISOString().split("T")[0];
          triggers._meta.source = "seed + nlm-feedback";
          writeFileSync(triggersFile, JSON.stringify(triggers, null, 2) + "\n", "utf-8");
          log(`\n  Emotional triggers: +${newPhrases} new phrases merged`);
        }
        try { unlinkSync(phrasesFile); } catch {}
      } catch (e) {
        log(`\n  Warning: failed to merge emotional phrases: ${e.message}`);
      }
    }
  }

  // Update state file
  state.pipeline.last_daily_run = new Date().toISOString();
  state.pipeline.sessions_processed += cleanedThisRun;
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + "\n", "utf-8");

  // Update run record
  db.prepare(`
    UPDATE pipeline_runs SET
      finished_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'),
      status = 'complete',
      discovered = ?,
      cleaned = ?,
      uploaded = ?,
      failed = ?
  `).run(newCount, cleanedThisRun, uploadedThisRun, 0);

  // Final stats
  const finalStats = {
    discovered: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'discovered'").get()["COUNT(*)"],
    cleaned: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'cleaned'").get()["COUNT(*)"],
    uploaded: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'uploaded'").get()["COUNT(*)"],
    failed: db.prepare("SELECT COUNT(*) FROM sessions WHERE status = 'failed'").get()["COUNT(*)"],
  };

  db.close();

  log(`\n=== Done: ${cleanedThisRun} cleaned, ${uploadedThisRun} uploaded ===`);
  log(`  Remaining: ${finalStats.discovered} discovered | ${finalStats.cleaned} cleaned | ${finalStats.failed} failed`);
}

main().catch((e) => {
  console.error("Pipeline error:", e.message);
  console.error(e.stack);
  process.exit(1);
});
