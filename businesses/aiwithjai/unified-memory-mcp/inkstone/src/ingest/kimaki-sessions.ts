/**
 * Inkstone — Kimaki/Opencode Session Ingestion
 *
 * Reads session data directly from opencode's SQLite database,
 * reconstructs conversations, summarizes via Ollama, and writes
 * wiki entity markdowns — same pipeline as the Hermes JSONL reader
 * but sourcing from the native kimaki/opencode DB format.
 *
 * Rolling summary: when a session has new messages, the previous summary
 * is fed to the LLM alongside only the new messages, producing an updated
 * summary that preserves full conversation context without re-reading
 * the entire session.
 */

import Database from "better-sqlite3";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LLMClient } from "../llm/client.js";
import { computeSpecificityScore, hashContent, WIKI_DIR, ensureDir, detectDomain } from "../config.js";
import { OLLAMA_CHAT_MODEL } from "../config.js";

const WIKI_ENTITIES_DIR = join(WIKI_DIR, "entities");
const MANIFEST_PATH = join(WIKI_DIR, ".opencode-ingest-manifest.json");

const OPENCODE_DB_PATH = process.env.INKSTONE_OPENCODE_DB
  || `${process.env.HOME || "/tmp"}/.local/share/opencode/opencode.db`;

// ── Manifest v2 (rolling summary support) ──────────────────────────

interface SessionCheckpoint {
  fingerprint: string;
  previousSummary: string;
  lastPartTime: number;
  updatedAt: string;
}

interface ManifestV2 {
  version: 2;
  sessions: Record<string, SessionCheckpoint>;
  legacyHashes?: string[];
}

function loadManifest(): ManifestV2 {
  try {
    if (!existsSync(MANIFEST_PATH)) return { version: 2, sessions: {} };
    const data = JSON.parse(readFileSync(MANIFEST_PATH, "utf-8"));

    if (data.version === 2) return data as ManifestV2;

    if (data.ingested && Array.isArray(data.ingested)) {
      return { version: 2, sessions: {}, legacyHashes: data.ingested };
    }

    return { version: 2, sessions: {} };
  } catch {
    return { version: 2, sessions: {} };
  }
}

function saveManifest(manifest: ManifestV2): void {
  ensureDir(WIKI_DIR);
  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

// ── Helpers ────────────────────────────────────────────────────────

function sessionToEntityFilename(sessionId: string, title: string): string {
  const clean = title
    .replace(/[^a-z0-9 _-]/gi, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
    .toLowerCase();
  const suffix = sessionId.replace(/^ses_/, "").slice(0, 8);
  return `${clean || "session"}-${suffix}.md`;
}

function formatWikiEntity(sessionText: string, summary: string, sessionTitle: string, sessionId: string, sessionDate: string): string {
  const now = new Date().toISOString();
  const domain = detectDomain(sessionText);

  return `---
title: Session ${sessionTitle}
created: ${now}
updated: ${now}
type: session-summary
platform: opencode
domain: ${domain}
session_date: ${sessionDate}
source: inkstone-ingest
model: ${OLLAMA_CHAT_MODEL}
opencode_session: ${sessionId}
---

${summary}
`;
}

// ── Prompts ────────────────────────────────────────────────────────

const SUMMARY_PROMPT = `You are a knowledge distiller. Extract lasting, reusable knowledge from a conversation session as a standalone wiki entry — NOT a session log.

CRITICAL RULES:
- Preserve EXACT values: file paths, command names, error messages, IDs, model names, config keys, URLs, version numbers.
- BAD: "the cron job had errors" → GOOD: "Clawver Heartbeat cron (e0806580): 24 consecutive errors, lastStatus: error"
- BAD: "they changed a config file" → GOOD: "Added opencodezen-2 provider to openclaw.json: baseUrl https://opencode.ai/zen/v1, models: big-pickle, glm-5-free"
- Include what FAILED, not just what succeeded.
- Include contradictions found.
- Attribute statements to people when it matters.

IGNORE:
- Greetings, pleasantries, tool invocation boilerplate, repeated acknowledgments

Return a markdown wiki entry with these sections. If a section has no content, omit it entirely.

## Summary
2-5 dense sentences: outcome, attempts, current state.

## Critical Findings
Numbered subsections with exact symptom, root cause, status (✅/⚠️/🔴), IDs, paths.

## Actions Taken
- ✅/⚠️/🔴 Action with exact detail

## Decisions Made
- Decision — Reason — Who

## Known Issues (Unresolved)
Exact error messages, missing deps, blockers.

## Next Steps
1. [Owner] Action item — dependency

## Emotional Responses
- "exact words" — emotion — trigger`;

const ROLLING_UPDATE_PROMPT = `You are updating an existing knowledge summary for a conversation that has continued with new messages.

You will receive the PREVIOUS SUMMARY and NEW MESSAGES. Produce an UPDATED SUMMARY that:
- Incorporates all new information from the new messages
- Preserves ALL existing details from the previous summary (unless explicitly contradicted by new messages)
- Keeps the same markdown section structure
- Stays concise — if the summary grows too long, compress older sections while keeping exact values

CRITICAL RULES:
- Preserve EXACT values: file paths, command names, error messages, IDs, model names, config keys, URLs, version numbers.
- Do NOT remove information from the previous summary unless it's been contradicted or resolved.
- If new messages resolve a previously-open issue, update its status (⚠️ → ✅).
- If new messages reveal new decisions, findings, or errors, add them.
- Return the updated summary in the same markdown format as the previous summary.`;

// ── DB Types ───────────────────────────────────────────────────────

interface OpencodeSessionRow {
  id: string;
  title: string;
  agent: string | null;
  model: string | null;
  time_created: number;
  time_updated: number;
}

interface OpencodeMessageRow {
  id: string;
  role: string;
}

interface OpencodePartRow {
  type: string;
  synthetic: number | null;
  text: string | null;
}

// ── Conversation extraction ────────────────────────────────────────

const NOISE_PREFIXES = [
  "<system-reminder>",
  "<discord-user",
  "<callout",
  "[current git branch",
  "[CONTEXT COMPACTION",
  "Summary generation was unavailable",
];

function isNoiseText(text: string): boolean {
  if (!text || text.length < 3) return true;
  return NOISE_PREFIXES.some((p) => text.startsWith(p));
}

function extractConversationText(
  db: Database.Database,
  sessionId: string,
  sinceTime?: number,
): { text: string; lastTime: number } {
  let msgQuery = `
    SELECT m.id, json_extract(m.data, '$.role') as role, m.time_created
    FROM message m
    WHERE m.session_id = ?
  `;
  const msgParams: (string | number)[] = [sessionId];

  if (sinceTime !== undefined) {
    msgQuery += ` AND m.time_created > ?`;
    msgParams.push(sinceTime);
  }

  msgQuery += ` ORDER BY m.time_created`;

  const messages = db.prepare(msgQuery).all(...msgParams) as (OpencodeMessageRow & { time_created: number })[];

  const lines: string[] = [];
  let lastTime = 0;

  for (const msg of messages) {
    let partQuery = `
      SELECT json_extract(p.data, '$.type') as type,
             json_extract(p.data, '$.synthetic') as synthetic,
             json_extract(p.data, '$.text') as text,
             p.time_created
      FROM part p
      WHERE p.message_id = ?
    `;
    const partParams: (string | number)[] = [msg.id];

    if (sinceTime !== undefined) {
      partQuery += ` AND p.time_created > ?`;
      partParams.push(sinceTime);
    }

    partQuery += ` ORDER BY p.time_created`;

    const parts = db.prepare(partQuery).all(...partParams) as (OpencodePartRow & { time_created: number })[];

    for (const part of parts) {
      if (part.synthetic) continue;
      if (part.type !== "text") continue;
      if (isNoiseText(part.text ?? "")) continue;
      lines.push(`${msg.role}: ${part.text}`);
      if (part.time_created > lastTime) lastTime = part.time_created;
    }
  }

  return { text: lines.join("\n"), lastTime };
}

function getLastPartTime(db: Database.Database, sessionId: string): number | null {
  const row = db.prepare(`
    SELECT MAX(p.time_created) as max_time
    FROM part p
    JOIN message m ON p.message_id = m.id
    WHERE m.session_id = ?
  `).get(sessionId) as { max_time: number | null } | undefined;

  return row?.max_time ?? null;
}

// ── Main ingestion ─────────────────────────────────────────────────

export interface IngestOpts {
  daysBack?: number;
  dryRun?: boolean;
  force?: boolean;
}

/** Process a single session: extract conversation, call LLM, write wiki entity.
 *  Returns 'written', 'skipped', or throws on LLM failure. */
async function processSingleSession(
  session: OpencodeSessionRow,
  db: Database.Database,
  llm: LLMClient,
  manifest: ManifestV2,
  opts: IngestOpts,
): Promise<'written' | 'skipped'> {
  const { dryRun = false, force = false } = opts;
  const lastPartTime = getLastPartTime(db, session.id);
  if (!lastPartTime) return 'skipped';

  const fingerprint = hashContent(session.id + lastPartTime);
  const checkpoint = manifest.sessions[session.id];

  if (!force && checkpoint && checkpoint.fingerprint === fingerprint) return 'skipped';

  const isNew = !checkpoint || !checkpoint.previousSummary;
  const sessionDate = new Date(session.time_created).toISOString().slice(0, 10);
  const sessionLabel = session.title || session.id;

  if (isNew) {
    const { text: sessionText, lastTime } = extractConversationText(db, session.id);
    if (sessionText.trim().length < 50) {
      console.log(`    ⊘ Skipped: too short (${sessionText.length} chars): ${sessionLabel}`);
      return 'skipped';
    }

    if (dryRun) {
      const fname = sessionToEntityFilename(session.id, session.title);
      console.log(`    [DRY RUN] NEW ${fname} (${sessionText.length} chars)`);
      return 'skipped';
    }

    console.log(`    → NEW: ${sessionLabel} (${session.agent || "?"})`);

    const response = await llm.chat([
      { role: "system", content: SUMMARY_PROMPT },
      { role: "user", content: sessionText.slice(0, 60000) },
    ]);

    const summary = response.text;
    const specificity = computeSpecificityScore(summary);
    if (specificity < 0.3) {
      console.log(`    ⊘ Skipped low-specificity (${specificity.toFixed(2)}): ${sessionLabel}`);
      return 'skipped';
    }

    const entityFilename = sessionToEntityFilename(session.id, session.title);
    const entityPath = join(WIKI_ENTITIES_DIR, entityFilename);
    const wikiContent = formatWikiEntity(sessionText, summary, session.title, session.id, sessionDate);

    writeFileSync(entityPath, wikiContent, "utf-8");
    manifest.sessions[session.id] = {
      fingerprint,
      previousSummary: summary,
      lastPartTime: lastTime,
      updatedAt: new Date().toISOString(),
    };
    saveManifest(manifest);

    console.log(`    ✓ ${entityFilename} (${response.provider}/${response.model}, spec ${specificity.toFixed(2)})`);
    return 'written';
  } else {
    const { text: newText, lastTime } = extractConversationText(db, session.id, checkpoint.lastPartTime);

    if (newText.trim().length < 10) {
      manifest.sessions[session.id].fingerprint = fingerprint;
      manifest.sessions[session.id].updatedAt = new Date().toISOString();
      saveManifest(manifest);
      return 'skipped';
    }

    if (dryRun) {
      console.log(`    [DRY RUN] ROLLING ${sessionLabel} (${newText.length} new chars)`);
      return 'skipped';
    }

    console.log(`    → ROLLING: ${sessionLabel} (${newText.length} new chars)`);

    const response = await llm.chat([
      { role: "system", content: ROLLING_UPDATE_PROMPT },
      { role: "user", content: `PREVIOUS SUMMARY:\n${checkpoint.previousSummary}\n\n---\n\nNEW MESSAGES:\n${newText.slice(0, 45000)}` },
    ]);

    const summary = response.text;
    const specificity = computeSpecificityScore(summary);
    if (specificity < 0.3) {
      console.log(`    ⊘ Skipped low-specificity (${specificity.toFixed(2)}): ${sessionLabel}`);
      return 'skipped';
    }

    const entityFilename = sessionToEntityFilename(session.id, session.title);
    const entityPath = join(WIKI_ENTITIES_DIR, entityFilename);
    const wikiContent = formatWikiEntity(newText, summary, session.title, session.id, sessionDate);

    writeFileSync(entityPath, wikiContent, "utf-8");
    manifest.sessions[session.id] = {
      fingerprint,
      previousSummary: summary,
      lastPartTime: lastTime,
      updatedAt: new Date().toISOString(),
    };
    saveManifest(manifest);

    console.log(`    ✓ ${entityFilename} [rolling] (${response.provider}/${response.model}, spec ${specificity.toFixed(2)})`);
    return 'written';
  }
}

export async function ingestOpencodeSessions(opts: IngestOpts = {}): Promise<{
  sessionsFound: number;
  summariesWritten: number;
  skipped: number;
  errors: string[];
}> {
  const { daysBack = 1, dryRun = false, force = false } = opts;
  const since = Date.now() - daysBack * 86400000;

  const llm = new LLMClient();
  const manifest = loadManifest();
  const errors: string[] = [];
  let sessionsFound = 0;
  let summariesWritten = 0;
  let skipped = 0;

  if (!existsSync(OPENCODE_DB_PATH)) {
    console.log(`  ⊘ Opencode DB not found: ${OPENCODE_DB_PATH}`);
    return { sessionsFound: 0, summariesWritten: 0, skipped: 0, errors: [] };
  }

  ensureDir(WIKI_ENTITIES_DIR);

  let db: Database.Database;
  try {
    db = new Database(OPENCODE_DB_PATH, { readonly: true });
  } catch (err) {
    const msg = `Failed to open opencode DB: ${err}`;
    console.error(`  ✗ ${msg}`);
    return { sessionsFound: 0, summariesWritten: 0, skipped: 0, errors: [msg] };
  }

  try {
    const sessions = db.prepare(`
      SELECT id, title, agent, model, time_created, time_updated
      FROM session
      WHERE time_updated > ?
      ORDER BY time_updated DESC
    `).all(since) as OpencodeSessionRow[];

    console.log(`  Found ${sessions.length} opencode session(s) modified in the last ${daysBack} day(s)`);

    for (const session of sessions) {
      sessionsFound++;

      try {
        const result = await processSingleSession(session, db, llm, manifest, opts);
        if (result === 'written') summariesWritten++;
        else skipped++;
      } catch (err) {
        const label = session.title || session.id;
        const msg = `Error processing session ${label}: ${err}`;
        console.error(`  ✗ ${msg}`);
        errors.push(msg);
      }
    }
  } finally {
    saveManifest(manifest);
    db.close();
  }

  return { sessionsFound, summariesWritten, skipped, errors };
}
