#!/usr/bin/env node
/**
 * Hippocampus Memory Sync Script
 * Run with: node scripts/hippocampus-sync.js
 * Or via bun: bun run scripts/hippocampus-sync.js
 */
'use strict'

const path = require('path')
const fs = require('fs')
const crypto = require('crypto')

const WORKSPACE = '/Users/clawdbot/clawd'
const MEMORY_DIR = path.join(WORKSPACE, 'memory')
const MEMORIES_DIR = path.join(WORKSPACE, 'memory/memories')
const ARCHIVE_DIR = path.join(WORKSPACE, 'memory/archive')
const WIKI_ENTITIES_DIR = path.join(WORKSPACE, 'wiki/entities')
const WIKI_CONCEPTS_DIR = path.join(WORKSPACE, 'wiki/concepts')
const DB_PATH = path.join(WORKSPACE, 'memory/memory.sqlite')

const MEMORY_FILE = 'MEMORY.md'
const CHUNK_SIZE_LINES = 40

const OLLAMA_EMBED_MODEL = 'nomic-embed-text'
const OPENAI_EMBED_MODEL = 'text-embedding-3-small'
const EMBED_TIMEOUT = 30000

// ─── DB helpers ───────────────────────────────────────────────────────────────
let db = null

function hashContent(content) {
  return crypto.createHash('sha256').update(content).update('\x00').digest('hex')
}

function countLines(content) {
  return content.split('\n').length
}

function chunkText(text, sizeLines) {
  const lines = text.split('\n')
  const chunks = []
  for (let i = 0; i < lines.length; i += sizeLines) {
    chunks.push(lines.slice(i, i + sizeLines).join('\n'))
  }
  return chunks.length > 0 ? chunks : [text]
}

async function dbInit(dbPath) {
  const { Database } = require('better-sqlite3')
  const db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('synchronous = NORMAL')
  return db
}

function ensureSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS files (
      path TEXT PRIMARY KEY,
      source TEXT NOT NULL DEFAULT 'memory',
      hash TEXT NOT NULL,
      mtime INTEGER NOT NULL,
      size INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS chunks (
      id TEXT PRIMARY KEY,
      path TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'memory',
      start_line INTEGER NOT NULL,
      end_line INTEGER NOT NULL,
      hash TEXT NOT NULL,
      model TEXT NOT NULL,
      text TEXT NOT NULL,
      embedding BLOB,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS embedding_cache (
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      provider_key TEXT NOT NULL,
      hash TEXT NOT NULL,
      embedding TEXT NOT NULL,
      dims INTEGER,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY(provider, model, provider_key, hash)
    );
    CREATE INDEX IF NOT EXISTS idx_chunks_path ON chunks(path);
    CREATE INDEX IF NOT EXISTS idx_chunks_source ON chunks(source);
  `)

  try {
    db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS chunks_fts USING fts5(
        text, id, path, source, model, start_line, end_line
      );
    `)
  } catch (e) {
    // FTS table may already exist
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS memory_relations (
      id TEXT PRIMARY KEY,
      from_chunk_id TEXT NOT NULL,
      to_chunk_id TEXT NOT NULL,
      relation_type TEXT NOT NULL DEFAULT 'references',
      weight REAL NOT NULL DEFAULT 1.0,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_relations_from ON memory_relations(from_chunk_id);
    CREATE INDEX IF NOT EXISTS idx_relations_to ON memory_relations(to_chunk_id);

    CREATE TABLE IF NOT EXISTS memory_decay (
      chunk_id TEXT PRIMARY KEY,
      decay_score REAL NOT NULL DEFAULT 1.0,
      access_count INTEGER NOT NULL DEFAULT 0,
      last_access INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_decay_score ON memory_decay(decay_score);
  `)
}

async function dbExec(sql, args = []) {
  const stmt = db.prepare(sql)
  if (args.length === 0) return stmt.all()
  return stmt.all(...args)
}

async function dbRun(sql, args = []) {
  const stmt = db.prepare(sql)
  if (args.length === 0) return stmt.run()
  return stmt.run(...args)
}

// ─── Embedding helpers ────────────────────────────────────────────────────────
let embedCache = {}

async function getEmbeddingWithRetry(text, projectDir) {
  const cacheKey = hashContent(text)
  if (embedCache[cacheKey]) return embedCache[cacheKey]

  // Try Ollama first (local)
  for (const [provider, url] of [
    ['ollama', 'http://localhost:11434'],
    ['ollama-cloud', 'http://localhost:11436'],
  ]) {
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), EMBED_TIMEOUT)
      const res = await fetch(`${url}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: OLLAMA_EMBED_MODEL, prompt: text }),
        signal: controller.signal,
      })
      clearTimeout(timeout)
      if (res.ok) {
        const data = await res.json()
        const embedding = data.embedding
        embedCache[cacheKey] = embedding
        // Cache it in DB
        await dbRun(
          `INSERT OR REPLACE INTO embedding_cache (provider, model, provider_key, hash, embedding, dims, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [provider, OLLAMA_EMBED_MODEL, 'default', cacheKey, JSON.stringify(embedding), embedding.length, Date.now()]
        )
        return embedding
      }
    } catch (e) {
      // Ollama not available, try next
    }
  }

  // Fall back to OpenAI-compatible
  const apiKey = process.env.OPENAI_API_KEY || process.env.OPENAI_KEY
  if (apiKey) {
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), EMBED_TIMEOUT)
      const res = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({ model: OPENAI_EMBED_MODEL, input: text }),
        signal: controller.signal,
      })
      clearTimeout(timeout)
      if (res.ok) {
        const data = await res.json()
        const embedding = data.data[0].embedding
        embedCache[cacheKey] = embedding
        await dbRun(
          `INSERT OR REPLACE INTO embedding_cache (provider, model, provider_key, hash, embedding, dims, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          ['openai', OPENAI_EMBED_MODEL, 'default', cacheKey, JSON.stringify(embedding), embedding.length, Date.now()]
        )
        return embedding
      }
    } catch (e) {
      // Skip OpenAI
    }
  }

  console.warn('[embed] No embedding provider available, using zero vector')
  return []
}

function listMarkdownFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return []
  return fs.readdirSync(dirPath)
    .filter(file => file.endsWith('.md'))
    .sort()
    .map(file => path.join(dirPath, file))
}

function discoverMemorySources(projectDir) {
  const sources = []

  // MEMORY.md
  const memoryPath = path.join(projectDir, MEMORY_FILE)
  if (fs.existsSync(memoryPath)) {
    sources.push({ filePath: memoryPath, sourceType: 'memory', label: MEMORY_FILE })
  }

  // AGENTS.md, SOUL.md, IDENTITY.md, HEARTBEAT.md — CRITICAL identity files
  for (const f of ['AGENTS.md', 'SOUL.md', 'IDENTITY.md', 'HEARTBEAT.md', 'TASKS.md', 'COS_PROTOCOLS.md']) {
    const fp = path.join(projectDir, f)
    if (fs.existsSync(fp)) {
      sources.push({ filePath: fp, sourceType: 'identity', label: f })
    }
  }

  // Daily logs
  const dailyDir = path.join(projectDir, MEMORY_DIR)
  for (const filePath of listMarkdownFiles(dailyDir)) {
    const basename = path.basename(filePath)
    if (/^\d{4}-\d{2}-\d{2}\.md$/.test(basename)) {
      sources.push({ filePath, sourceType: 'daily_log', label: `memory/${basename}` })
    }
  }

  // Structured memories
  const structuredDir = path.join(projectDir, MEMORIES_DIR)
  for (const filePath of listMarkdownFiles(structuredDir)) {
    const basename = path.basename(filePath)
    sources.push({ filePath, sourceType: 'structured_memory', label: `memory/memories/${basename}` })
  }

  // Wiki entities
  const wikiEntitiesDir = path.join(projectDir, WIKI_ENTITIES_DIR)
  for (const filePath of listMarkdownFiles(wikiEntitiesDir)) {
    const basename = path.basename(filePath)
    sources.push({ filePath, sourceType: 'wiki_entity', label: `wiki/entities/${basename}` })
  }

  // Wiki concepts
  const wikiConceptsDir = path.join(projectDir, WIKI_CONCEPTS_DIR)
  for (const filePath of listMarkdownFiles(wikiConceptsDir)) {
    const basename = path.basename(filePath)
    sources.push({ filePath, sourceType: 'wiki_concept', label: `wiki/concepts/${basename}` })
  }

  return sources
}

async function ensureDecayRows(chunkIds, now) {
  for (const chunkId of chunkIds) {
    await dbRun(
      `INSERT OR IGNORE INTO memory_decay (chunk_id, decay_score, access_count, last_access, created_at)
       VALUES (?, 1.0, 0, ?, ?)`,
      [chunkId, now, now]
    )
  }
}

// ─── Main sync ────────────────────────────────────────────────────────────────
async function syncMemoryIndex(projectDir) {
  ensureSchema(db)
  
  // Pre-load embedding cache
  const cachedEmbeds = await dbExec(`SELECT hash, embedding FROM embedding_cache`)
  for (const row of cachedEmbeds) {
    try { embedCache[row.hash] = JSON.parse(row.embedding) } catch (e) {}
  }

  const sources = discoverMemorySources(projectDir)
  console.log(`[sync] Discovered ${sources.length} memory sources`)
  
  let totalIndexed = 0
  let totalSkipped = 0
  let totalErrors = 0

  for (const src of sources) {
    try {
      const content = fs.readFileSync(src.filePath, 'utf-8')
      const stat = fs.statSync(src.filePath)
      const contentHash = hashContent(content)

      const existing = await dbExec('SELECT hash FROM files WHERE path = ?', [src.filePath])
      if (existing.length > 0 && existing[0].hash === contentHash) {
        totalSkipped++
        continue
      }

      const chunks = chunkText(content, CHUNK_SIZE_LINES)
      const now = Date.now()

      // Get embeddings
      const embeddings = await Promise.all(
        chunks.map(c => getEmbeddingWithRetry(c, projectDir))
      )

      const chunkIds = []

      // Delete old
      await dbRun('DELETE FROM chunks WHERE path = ?', [src.filePath])
      try {
        await dbRun("DELETE FROM chunks_fts WHERE id IN (SELECT id FROM chunks_fts WHERE path = ?)", [src.filePath])
      } catch (e) {}
      
      // Clean decay rows
      const priorDecayRows = await dbExec(
        `SELECT chunk_id FROM memory_decay WHERE chunk_id LIKE ?`,
        [`${src.filePath}::%`]
      )
      for (const row of priorDecayRows) {
        await dbRun('DELETE FROM memory_relations WHERE from_chunk_id = ? OR to_chunk_id = ?', [row.chunk_id, row.chunk_id])
        await dbRun('DELETE FROM memory_decay WHERE chunk_id = ?', [row.chunk_id])
      }

      for (let i = 0; i < chunks.length; i++) {
        const chunkContent = chunks[i]
        const chunkHash = hashContent(chunkContent)
        const chunkId = `${src.filePath}::${i}`
        const startLine = i * CHUNK_SIZE_LINES + 1
        const endLine = Math.min((i + 1) * CHUNK_SIZE_LINES, countLines(content))
        const embeddingJson = embeddings[i] && embeddings[i].length > 0 ? JSON.stringify(embeddings[i]) : null
        chunkIds.push(chunkId)

        await dbRun(
          `INSERT OR REPLACE INTO chunks (id, path, source, start_line, end_line, hash, model, text, embedding, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [chunkId, src.filePath, src.sourceType, startLine, endLine, chunkHash, 'local', chunkContent, embeddingJson, now]
        )

        try {
          await dbRun(
            `INSERT INTO chunks_fts (text, id, path, source, model, start_line, end_line) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [chunkContent, chunkId, src.filePath, src.sourceType, 'local', startLine, endLine]
          )
        } catch (e) {}
      }

      await ensureDecayRows(chunkIds, now)

      await dbRun(
        `INSERT OR REPLACE INTO files (path, source, hash, mtime, size) VALUES (?, ?, ?, ?, ?)`,
        [src.filePath, src.sourceType, contentHash, stat.mtimeMs, stat.size]
      )

      totalIndexed += chunks.length
      console.log(`  ✓ ${src.label}: ${chunks.length} chunks`)
    } catch (err) {
      totalErrors++
      console.error(`  ✗ ${src.label}: ${err.message}`)
    }
  }

  // Cleanup deleted files
  const allFiles = await dbExec('SELECT path FROM files')
  for (const row of allFiles) {
    if (!fs.existsSync(row.path)) {
      await dbRun('DELETE FROM chunks WHERE path = ?', [row.path])
      try { await dbRun('DELETE FROM chunks_fts WHERE path = ?', [row.path]) } catch (e) {}
      await dbRun('DELETE FROM files WHERE path = ?', [row.path])
      console.log(`  - Removed deleted file: ${row.path}`)
    }
  }

  // Print summary
  console.log(`\n=== Sync Complete ===`)
  console.log(`  Indexed: ${totalIndexed} chunks from ${sources.filter(s => !s.label.includes('SKIP')).length - totalSkipped} files`)
  console.log(`  Skipped: ${totalSkipped} (unchanged)`)
  console.log(`  Errors:  ${totalErrors}`)

  const stats = await dbExec('SELECT source, COUNT(*) as count FROM chunks GROUP BY source ORDER BY count DESC')
  console.log(`\n  Chunk breakdown:`)
  for (const row of stats) {
    console.log(`    ${row.source}: ${row.count}`)
  }
  
  const total = await dbExec('SELECT COUNT(*) as count FROM chunks')
  console.log(`    TOTAL: ${total[0].count}`)
}

async function main() {
  console.log(`[hippocampus-sync] Starting sync for ${WORKSPACE}`)
  console.log(`[hippocampus-sync] DB: ${DB_PATH}`)
  console.log('')
  
  db = await dbInit(DB_PATH)
  await syncMemoryIndex(WORKSPACE)
  
  db.close()
  console.log('\n[hippocampus-sync] Done.')
}

main().catch(e => {
  console.error('Fatal:', e)
  process.exit(1)
})
