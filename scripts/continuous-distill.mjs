#!/usr/bin/env node

import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, readdirSync } from 'fs';
import { join } from 'path';
import https from 'https';

const ROOT = '/Users/clawdbot/clawd';
const KIMAKI_BIN = '/Users/clawdbot/.kimaki/bin/kimaki';
const MEMORY_DIR = join(ROOT, 'memory');
const MEMORIES_DIR = join(MEMORY_DIR, 'memories');
const DAILY_LOG = join(MEMORY_DIR, `${new Date().toISOString().split('T')[0]}.md`);
const STATE_FILE = join(MEMORY_DIR, 'distill-state.json');

const dotenvPath = join(ROOT, '.env');
if (existsSync(dotenvPath)) {
  const dotenv = readFileSync(dotenvPath, 'utf8');
  for (const line of dotenv.split('\n')) {
    const match = line.match(/^(\w+)=(.*)$/);
    if (match) process.env[match[1]] = match[2].trim();
  }
}

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = process.env.DISTILL_MODEL || 'deepseek/deepseek-v4-flash:free';
const FALLBACK_MODEL = process.env.DISTILL_FALLBACK_MODEL || 'google/gemma-4-31b-it:free';
const LOOKBACK_MINUTES = 35;

function loadState() {
  if (!existsSync(STATE_FILE)) return { processedSessions: [], lastRun: null };
  try { return JSON.parse(readFileSync(STATE_FILE, 'utf8')); }
  catch { return { processedSessions: [], lastRun: null }; }
}

function saveState(state) {
  state.lastRun = new Date().toISOString();
  state.processedSessions = state.processedSessions.slice(-500);
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function getRecentSessions() {
  const cutoff = new Date(Date.now() - LOOKBACK_MINUTES * 60 * 1000).toISOString();
  try {
    let raw = '';
    try {
      raw = execSync(`${KIMAKI_BIN} session list --json --project ${ROOT} 2>/dev/null`, {
        encoding: 'utf8', timeout: 30000, maxBuffer: 50 * 1024 * 1024
      });
    } catch (e) {
      raw = e.stdout || '';
    }
    if (!raw.trim()) {
      console.log('[distill] No JSON output from session list, trying text parsing');
      const textRaw = execSync(`${KIMAKI_BIN} session list --project ${ROOT} 2>/dev/null`, {
        encoding: 'utf8', timeout: 30000
      });
      return textRaw.trim().split('\n').filter(l => l.includes('|')).map(line => {
        const parts = line.split('|').map(p => p.trim());
        return {
          id: parts[0],
          title: parts[1] || '',
          updated: parts[3] || ''
        };
      }).filter(s => {
        const ts = s.updated || '';
        return ts >= cutoff && s.id && s.id.startsWith('ses_');
      });
    }
    const sessions = JSON.parse(raw);
    return sessions.filter(s => {
      const ts = s.updated || s.created_at || s.started_at || '';
      return ts >= cutoff;
    });
  } catch (e) {
    console.error(`[distill] Failed to list sessions: ${e.message}`);
    return [];
  }
}

function readSession(sessionId) {
  const tmpFile = `/tmp/distill-${sessionId}.md`;
  try {
    execSync(`${KIMAKI_BIN} session read ${sessionId} > ${tmpFile} 2>/dev/null`, {
      encoding: 'utf8', timeout: 60000, maxBuffer: 50 * 1024 * 1024
    });
    const content = readFileSync(tmpFile, 'utf8');
    if (content.length < 200) return null;
    return content;
  } catch {
    return null;
  }
}

function summarizeWithLLM(text, model) {
  return new Promise((resolve, reject) => {
    const truncated = text.slice(0, 12000);
    const prompt = `Extract memorable items from this agent session. Output ONLY a JSON array of objects with keys: type (decision|fact|correction|preference|task), content (one concise sentence), tags (array of 2-4 lowercase tags).

Rules:
- ONLY extract items specific to this project/user, not general knowledge
- Include: decisions made, user corrections/preferences, task outcomes, technical discoveries
- Skip: routine tool calls, generic AI responses, session metadata
- Max 5 items per session

Session:
${truncated}`;

    const postData = JSON.stringify({
      model,
      messages: [
        { role: 'system', content: 'You extract structured knowledge from conversations. Output only valid JSON arrays.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 1000,
      temperature: 0.1
    });

    const req = https.request(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) return reject(new Error(parsed.error.message));
          const content = parsed.choices?.[0]?.message?.content || '';
          const jsonMatch = content.match(/\[[\s\S]*\]/);
          if (!jsonMatch) return reject(new Error('No JSON array in response'));
          resolve(JSON.parse(jsonMatch[0]));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function summarizeWithFallback(text) {
  try {
    return await summarizeWithLLM(text, MODEL);
  } catch (primaryError) {
    console.log(`[distill] Primary model failed: ${primaryError.message}, trying fallback...`);
    try {
      return await summarizeWithLLM(text, FALLBACK_MODEL);
    } catch (fallbackError) {
      console.error(`[distill] Fallback also failed: ${fallbackError.message}`);
      return null;
    }
  }
}

function writeToDailyLog(items, sessionId) {
  const timestamp = new Date().toISOString().split('T')[1].substring(0, 5);
  const header = `## ${new Date().toISOString().split('T')[0]} ${timestamp} (distill from ${sessionId})`;

  const lines = items.map(item => `- **[${item.type}]** ${item.content} _[${item.tags?.join(', ') || ''}]_`);
  const entry = `\n${header}\n${lines.join('\n')}\n`;

  if (!existsSync(DAILY_LOG)) {
    writeFileSync(DAILY_LOG, `# Daily Log\n${entry}`, 'utf8');
  } else {
    appendFileSync(DAILY_LOG, entry, 'utf8');
  }
}

function writeToStructuredMemory(items) {
  if (!existsSync(MEMORIES_DIR)) mkdirSync(MEMORIES_DIR, { recursive: true });
  let written = 0;

  for (const item of items) {
    if (!['decision', 'fact', 'correction', 'preference'].includes(item.type)) continue;
    const ts = Date.now();
    const slug = item.content.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20);
    const filename = `${item.type}-${ts}-${slug}.md`;
    const filepath = join(MEMORIES_DIR, filename);

    const frontmatter = [
      `id: ${item.type}-${ts}-${slug}`,
      `category: ${item.type}`,
      `confidence: 0.7`,
      `tags: ${JSON.stringify(item.tags || [])}`,
      `lifecycle: active`,
      `created: ${new Date().toISOString()}`,
      `last_accessed: ${new Date().toISOString()}`,
      `access_count: 0`,
      `source: continuous-distill`
    ].join('\n');

    writeFileSync(filepath, `---\n${frontmatter}\n---\n\n${item.content}\n`, 'utf8');
    written++;
  }
  return written;
}

async function main() {
  console.log(`[distill] Starting continuous distillation (${new Date().toISOString()})`);
  console.log(`[distill] Model: ${MODEL}, Fallback: ${FALLBACK_MODEL}`);

  const state = loadState();
  const sessions = getRecentSessions();
  const newSessions = sessions.filter(s => {
    const sid = s.id || s.session_id || '';
    return sid && !state.processedSessions.includes(sid);
  });

  console.log(`[distill] Recent sessions: ${sessions.length}, New: ${newSessions.length}`);

  if (newSessions.length === 0) {
    console.log('[distill] Nothing to process.');
    saveState(state);
    return;
  }

  let totalItems = 0;
  let totalStructured = 0;

  for (const session of newSessions.slice(0, 5)) {
    const sid = session.id || session.session_id;
    console.log(`[distill] Processing ${sid}...`);

    const content = readSession(sid);
    if (!content) {
      console.log(`[distill]   Skipped: couldn't read content`);
      state.processedSessions.push(sid);
      continue;
    }

    const items = await summarizeWithFallback(content);
    if (!items || items.length === 0) {
      console.log(`[distill]   No memorable items extracted`);
      state.processedSessions.push(sid);
      continue;
    }

    console.log(`[distill]   Extracted ${items.length} items`);
    writeToDailyLog(items, sid);
    const structured = writeToStructuredMemory(items);
    totalItems += items.length;
    totalStructured += structured;
    state.processedSessions.push(sid);
  }

  saveState(state);
  console.log(`[distill] Done: ${totalItems} items extracted, ${totalStructured} structured memories written`);
}

main().catch(e => {
  console.error(`[distill] Fatal error: ${e.message}`);
  process.exit(1);
});
