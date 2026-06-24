import type { Plugin } from '@opencode-ai/plugin'
import type { ToolContext } from '@opencode-ai/plugin/tool'
import crypto from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import { z } from 'zod'

const MEMORY_DB = 'memory/memory.sqlite'
const MEMORY_FILE = 'MEMORY.md'
const SOUL_FILE = 'nanobot/workspace/SOUL.md'
const IDENTITY_FILE = 'nanobot/workspace/IDENTITY.md'

const EMBEDDING_MODEL = 'nomic-embed-text'

function tool<Args extends z.ZodRawShape>(input: {
  description: string
  args: Args
  execute(args: z.infer<z.ZodObject<Args>>, context: ToolContext): Promise<string>
}) {
  return input
}

async function getDb(projectDir: string) {
  const { createClient } = await import('@libsql/client')
  const dbPath = path.join(projectDir, MEMORY_DB)
  const dir = path.dirname(dbPath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  return createClient({ url: `file:${dbPath}` })
}

function loadEnv(projectDir: string) {
  const envPath = path.join(projectDir, '.env')
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8')
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([^=]+)=(.*)$/)
      if (match) {
        process.env[match[1].trim()] = match[2].trim()
      }
    })
  }
}

const embeddingCache = new Map<string, number[]>()

async function getEmbeddingWithRetry(text: string, projectDir: string, retries = 3): Promise<number[]> {
  const cacheKey = text.slice(0, 200)
  if (embeddingCache.has(cacheKey)) {
    return embeddingCache.get(cacheKey)!
  }
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await getEmbedding(text, projectDir)
      if (result.length > 0) {
        embeddingCache.set(cacheKey, result)
        return result
      }
    } catch (e) {
      console.warn(`[memory] Embedding attempt ${attempt} failed, retrying in ${attempt * 1000}ms...`)
      await new Promise(r => setTimeout(r, attempt * 1000))
    }
  }
  return []
}

export async function getEmbedding(text: string, projectDir?: string): Promise<number[]> {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    
    const response = await fetch('http://localhost:11434/api/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        prompt: text.slice(0, 8000),
      }),
      signal: controller.signal,
    })
    clearTimeout(timeout)

    if (!response.ok) {
      console.warn('[memory] Ollama Embedding API error:', await response.text())
      return []
    }

    const data = await response.json()
    return data.embedding || []
  } catch (error) {
    console.warn('[memory] Ollama Embedding generation failed. Ensure ollama is running:', error)
    return []
  }
}

async function searchByEmbedding(projectDir: string, query: string, topK = 5) {
  const db = await getDb(projectDir)
  const queryEmbedding = await getEmbedding(query, projectDir)
  
  if (queryEmbedding.length === 0) {
    return []
  }

  const chunks = await db.execute('SELECT id, path, text, embedding, start_line, end_line FROM chunks WHERE embedding IS NOT NULL')
  
  const results = chunks.rows
    .map((row: any) => {
      if (!row.embedding) return { ...row, score: 0 }
      
      let chunkEmb: number[]
      try {
        chunkEmb = JSON.parse(row.embedding)
      } catch {
        return { ...row, score: 0 }
      }

      const dot = queryEmbedding.reduce((sum, v, i) => sum + v * (chunkEmb[i] || 0), 0)
      const mag1 = Math.sqrt(queryEmbedding.reduce((s, v) => s + v * v, 0))
      const mag2 = Math.sqrt(chunkEmb.reduce((s, v) => s + v * v, 0))
      const score = mag1 && mag2 ? dot / (mag1 * mag2) : 0

      return { ...row, score }
    })
    .filter((r: any) => r.score > 0.3)
    .sort((a: any, b: any) => b.score - a.score)
    .slice(0, topK)

  return results
}

async function ensureSchema(projectDir: string) {
  const db = await getDb(projectDir)
  await db.execute(`
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)
  `)
  await db.execute(`
    CREATE TABLE IF NOT EXISTS files (
      path TEXT PRIMARY KEY,
      source TEXT NOT NULL DEFAULT 'memory',
      hash TEXT NOT NULL,
      mtime INTEGER NOT NULL,
      size INTEGER NOT NULL
    )
  `)
  await db.execute(`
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
    )
  `)
  await db.execute(`
    CREATE TABLE IF NOT EXISTS embedding_cache (
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      provider_key TEXT NOT NULL,
      hash TEXT NOT NULL,
      embedding TEXT NOT NULL,
      dims INTEGER,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY(provider, model, provider_key, hash)
    )
  `)
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_chunks_path ON chunks(path)`)
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_chunks_source ON chunks(source)`)
  await db.execute(`CREATE VIRTUAL TABLE IF NOT EXISTS chunks_fts USING fts5(text, id, path, source, model, start_line, end_line)`)
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS memory_relations (
      id TEXT PRIMARY KEY,
      from_chunk_id TEXT NOT NULL,
      to_chunk_id TEXT NOT NULL,
      relation_type TEXT NOT NULL DEFAULT 'references',
      weight REAL NOT NULL DEFAULT 1.0,
      created_at INTEGER NOT NULL
    )
  `)
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_relations_from ON memory_relations(from_chunk_id)`)
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_relations_to ON memory_relations(to_chunk_id)`)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS memory_decay (
      chunk_id TEXT PRIMARY KEY,
      decay_score REAL NOT NULL DEFAULT 1.0,
      access_count INTEGER NOT NULL DEFAULT 0,
      last_access INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    )
  `)
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_decay_score ON memory_decay(decay_score)`)
}

function hashContent(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex')
}

function chunkText(text: string, maxLines = 80): string[] {
  const lines = text.split('\n')
  const chunks: string[] = []
  let currentChunk = []
  let currentLength = 0
  const MAX_CHAR_LENGTH = 6000

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (currentChunk.length >= maxLines || currentLength + line.length > MAX_CHAR_LENGTH) {
      if (currentChunk.length > 0) {
        chunks.push(currentChunk.join('\n'))
        currentChunk = []
        currentLength = 0
      }
    }
    currentChunk.push(line)
    currentLength += line.length + 1 // +1 for newline
  }
  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join('\n'))
  }
  return chunks
}

function countLines(text: string): number {
  return text.split('\n').length
}

export async function syncMemoryIndex(projectDir: string) {
  await ensureSchema(projectDir)
  const db = await getDb(projectDir)
  const memoryPath = path.join(projectDir, MEMORY_FILE)
  
  if (!fs.existsSync(memoryPath)) {
    return { indexed: 0, skipped: 0 }
  }

  const content = fs.readFileSync(memoryPath, 'utf-8')
  const stat = fs.statSync(memoryPath)
  const contentHash = hashContent(content)

  const existing = await db.execute('SELECT hash FROM files WHERE path = ?', [memoryPath])
  if (existing.rows.length > 0 && existing.rows[0].hash === contentHash) {
    return { indexed: 0, skipped: 1 }
  }

  const chunks = chunkText(content, 80)
  const now = Date.now()
  
  const embeddings = await Promise.all(chunks.map(c => getEmbeddingWithRetry(c, projectDir)))

  await db.execute('DELETE FROM chunks WHERE path = ?', [memoryPath])
  await db.execute('DELETE FROM chunks_fts WHERE path = ?', [memoryPath])

  for (let i = 0; i < chunks.length; i++) {
    const chunkText = chunks[i]
    const chunkHash = hashContent(chunkText)
    const chunkId = `${memoryPath}::${i}`
    const startLine = i * 80 + 1
    const endLine = Math.min((i + 1) * 80, countLines(content))
    const embeddingJson = embeddings[i].length > 0 ? JSON.stringify(embeddings[i]) : null

    await db.execute(
      `INSERT OR REPLACE INTO chunks (id, path, source, start_line, end_line, hash, model, text, embedding, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [chunkId, memoryPath, 'memory', startLine, endLine, chunkHash, 'local', chunkText, embeddingJson, now]
    )

    await db.execute(
      `INSERT INTO chunks_fts (text, id, path, source, model, start_line, end_line) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [chunkText, chunkId, memoryPath, 'memory', 'local', startLine, endLine]
    )
  }

  await db.execute(
    `INSERT OR REPLACE INTO files (path, source, hash, mtime, size) VALUES (?, ?, ?, ?, ?)`,
    [memoryPath, 'memory', contentHash, stat.mtimeMs, stat.size]
  )

  return { indexed: chunks.length, skipped: 0 }
}

async function buildGraphEdges(projectDir: string) {
  const db = await getDb(projectDir)
  const now = Date.now()
  
  const allChunks = await db.execute('SELECT id, text FROM chunks')
  
  const headingMap = new Map<string, string[]>()
  for (const chunk of allChunks.rows) {
    const id = chunk.id as string
    const text = chunk.text as string
    const headings = text.split('\n')
      .filter(l => l.startsWith('##'))
      .map(l => l.replace(/^#+\s*/, '').trim().toLowerCase())
      .filter(h => h.length > 3)
    headingMap.set(id, headings)
  }
  
  const ids = Array.from(headingMap.keys())
  let edgesCreated = 0
  
  for (let i = 0; i < ids.length; i++) {
    const headingsA = headingMap.get(ids[i]) || []
    if (headingsA.length === 0) continue
    
    for (let j = i + 1; j < ids.length; j++) {
      const headingsB = headingMap.get(ids[j]) || []
      if (headingsB.length === 0) continue
      
      const overlap = headingsA.filter(h => headingsB.includes(h))
      if (overlap.length >= 1) {
        const edgeId = hashContent(`${ids[i]}->${ids[j]}`)
        await db.execute(
          `INSERT OR IGNORE INTO memory_relations (id, from_chunk_id, to_chunk_id, relation_type, weight, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
          [edgeId, ids[i], ids[j], 'related_by_topic', overlap.length, now]
        )
        edgesCreated++
      }
    }
  }
  
  return { edgesCreated }
}

async function processDreamCycle(projectDir: string) {
  const db = await getDb(projectDir)
  const now = Date.now()
  const ONE_DAY_MS = 24 * 60 * 60 * 1000

  // PHASE 1: Decay - reduce score for chunks not accessed in 72h
  await db.execute(`
    UPDATE memory_decay 
    SET decay_score = decay_score - 0.1 
    WHERE last_access < ? AND decay_score > 0
  `, [now - (ONE_DAY_MS * 3)])

  // PHASE 2: Prune - delete fully decayed chunks older than 30 days
  const expired = await db.execute(`
    SELECT chunk_id FROM memory_decay 
    WHERE decay_score <= 0 AND created_at < ?
  `, [now - (ONE_DAY_MS * 30)])

  let prunedCount = 0
  for (const row of expired.rows) {
    const cid = row.chunk_id as string
    await db.execute('DELETE FROM chunks WHERE id = ?', [cid])
    try { await db.execute('DELETE FROM chunks_fts WHERE id = ?', [cid]) } catch {}
    await db.execute('DELETE FROM memory_decay WHERE chunk_id = ?', [cid])
    await db.execute('DELETE FROM memory_relations WHERE from_chunk_id = ? OR to_chunk_id = ?', [cid, cid])
    prunedCount++
  }

  // PHASE 3: Ensure all current chunks have decay tracking
  const untracked = await db.execute(`
    SELECT c.id FROM chunks c 
    LEFT JOIN memory_decay d ON c.id = d.chunk_id 
    WHERE d.chunk_id IS NULL
  `)
  for (const row of untracked.rows) {
    await db.execute(
      'INSERT INTO memory_decay (chunk_id, decay_score, access_count, last_access, created_at) VALUES (?, 1.0, 0, ?, ?)',
      [row.id, now, now]
    )
  }

  // PHASE 4: Build graph edges
  const graphResult = await buildGraphEdges(projectDir)

  return { prunedCount, edgesCreated: graphResult.edgesCreated, tracked: untracked.rows.length }
}

async function searchMemory(projectDir: string, query: string, options?: { maxResults?: number; minScore?: number }) {
  await syncMemoryIndex(projectDir)
  const db = await getDb(projectDir)
  const maxResults = options?.maxResults || 4
  const minScore = options?.minScore || 0.35

  // 1. FTS5 Search
  const ftsResults = await db.execute(
    `SELECT c.id, c.path, c.start_line as startLine, c.end_line as endLine, 
            snippet(chunks_fts, 0, '<mark>', '</mark>', '...', 32) as snippet,
            abs(bm25(chunks_fts)) as score
     FROM chunks_fts c
     WHERE chunks_fts MATCH ?
     ORDER BY score DESC
     LIMIT ?`,
    [query, maxResults]
  )

  // 2. Vector Search
  const vecResults = await searchByEmbedding(projectDir, query, maxResults)

  // Merge and deduplicate by id
  const merged = new Map()
  
  for (const r of ftsResults.rows) {
    if (Number(r.score) >= minScore) {
      merged.set(r.id, {
        path: r.path,
        startLine: r.startLine,
        endLine: r.endLine,
        score: Number(r.score),
        snippet: r.snippet,
        type: 'fts'
      })
    }
  }

  for (const r of vecResults) {
    if (!merged.has(r.id) && r.score >= minScore) {
      merged.set(r.id, {
        path: r.path,
        startLine: r.start_line,
        endLine: r.end_line,
        score: Number(r.score),
        snippet: (r.text || '').substring(0, 150) + '...',
        type: 'vector'
      })
    } else if (merged.has(r.id)) {
      // Boost score if found in both
      const existing = merged.get(r.id)
      existing.score += Number(r.score) * 0.5
      existing.type = 'hybrid'
    }
  }

  // 3. Graph Boost - bump scores for chunks with many relations
  const chunkIds = Array.from(merged.keys())
  if (chunkIds.length > 0) {
    const placeholders = chunkIds.map(() => '?').join(',')
    const graphBoosts = await db.execute(
      `SELECT from_chunk_id as cid, COUNT(*) as edge_count FROM memory_relations WHERE from_chunk_id IN (${placeholders}) GROUP BY from_chunk_id`,
      chunkIds
    )
    for (const row of graphBoosts.rows) {
      const entry = merged.get(row.cid as string)
      if (entry) {
        entry.score += Number(row.edge_count) * 0.15
      }
    }
  }

  // 4. Decay Boost - recent chunks get a bump
  const decayBoosts = await db.execute(
    `SELECT chunk_id, decay_score FROM memory_decay WHERE decay_score > 0.5`
  )
  for (const row of decayBoosts.rows) {
    const entry = merged.get(row.chunk_id as string)
    if (entry) {
      entry.score += Number(row.decay_score) * 0.2
      // Update access
      await db.execute('UPDATE memory_decay SET access_count = access_count + 1, last_access = ? WHERE chunk_id = ?', [Date.now(), row.chunk_id])
    }
  }

  return Array.from(merged.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
}

async function readMemoryFile(projectDir: string, filePath: string, from?: number, lines?: number) {
  const fullPath = path.join(projectDir, filePath)
  if (!fs.existsSync(fullPath)) {
    return { text: '', error: 'File not found' }
  }
  const content = fs.readFileSync(fullPath, 'utf-8')
  const allLines = content.split('\n')
  const start = (from || 1) - 1
  const count = lines || allLines.length
  return { text: allLines.slice(start, start + count).join('\n') }
}

function getTodayLogPath(projectDir: string): string {
  const today = new Date().toISOString().split('T')[0]
  return path.join(projectDir, 'memory', `${today}.md`)
}

async function loadAllMemorySources(projectDir: string): Promise<{
  soul: string
  identity: string
  memory: string
  dailyLog: string
}> {
  const soulPath = path.join(projectDir, SOUL_FILE)
  const identityPath = path.join(projectDir, IDENTITY_FILE)
  const memoryPath = path.join(projectDir, MEMORY_FILE)
  const dailyPath = getTodayLogPath(projectDir)

  let soul = ''
  let identity = ''
  let memory = ''
  let dailyLog = ''

  if (fs.existsSync(soulPath)) {
    soul = fs.readFileSync(soulPath, 'utf-8')
  }
  if (fs.existsSync(identityPath)) {
    identity = fs.readFileSync(identityPath, 'utf-8')
  }
  if (fs.existsSync(memoryPath)) {
    memory = fs.readFileSync(memoryPath, 'utf-8')
  }
  if (fs.existsSync(dailyPath)) {
    dailyLog = fs.readFileSync(dailyPath, 'utf-8')
  }

  return { soul, identity, memory, dailyLog }
}

function buildSystemPrompt(sources: { soul: string; identity: string; memory: string; dailyLog: string }): string[] {
  const parts: string[] = []

  if (sources.soul) {
    parts.push(`## PERSONALITY (from SOUL.md)\n${sources.soul}`)
  }

  if (sources.identity) {
    parts.push(`## ROLE & CONSTRAINTS (from IDENTITY.md)\n${sources.identity}`)
  }

  if (sources.memory) {
    const headings = sources.memory.split('\n').filter(l => l.startsWith('#')).map(l => l.trim()).join('\n')
    parts.push(`## PROJECT MEMORY (key topics)\n${headings}\n\nFull memory available via memory_search tool.`)
  }

  if (sources.dailyLog) {
    parts.push(`## TODAY'S CONTEXT (from daily log)\n${sources.dailyLog.slice(0, 1500)}`)
  }

  parts.push(`## MEMORY TOOLS\nYou have access to:\n- memory_search: Search project memory for prior work, decisions, dates, people\n- memory_get: Read specific sections from memory files\n- memory_write: Save important learnings to memory\n\nUse these tools actively to remember context across sessions.`)

  return parts
}

async function getMemorySummaryForSystemPrompt(projectDir: string): Promise<string[]> {
  const sources = await loadAllMemorySources(projectDir)
  return buildSystemPrompt(sources)
}

export const memorySystemPlugin: Plugin = async ({ directory }) => {
  return {
    tool: {
      memory_search: tool({
        description: 'Search project memory for prior work, decisions, dates, people, preferences. Use this proactively.',
        args: {
          query: z.string().describe('Search query'),
          maxResults: z.number().optional().describe('Max results (default 6)'),
          minScore: z.number().optional().describe('Min score (default 0.35)'),
        },
        async execute({ query, maxResults, minScore }, context) {
          try {
            await syncMemoryIndex(context.directory)
            const results = await searchMemory(context.directory, query, { maxResults, minScore })
            return JSON.stringify({ results })
          } catch (error) {
            return JSON.stringify({ results: [], error: String(error) })
          }
        },
      }),
      memory_get: tool({
        description: 'Read specific section from memory file.',
        args: {
          path: z.string().describe('Memory file path (e.g., MEMORY.md, memory/2026-03-31.md)'),
          from: z.number().optional().describe('Start line (1-indexed)'),
          lines: z.number().optional().describe('Number of lines'),
        },
        async execute({ path: filePath, from, lines }, context) {
          try {
            const result = await readMemoryFile(context.directory, filePath, from, lines)
            return JSON.stringify(result)
          } catch (error) {
            return JSON.stringify({ text: '', error: String(error) })
          }
        },
      }),
      memory_write: tool({
        description: 'Save important learnings, decisions, or insights to project memory. Creates or updates MEMORY.md and daily log.',
        args: {
          content: z.string().describe('What to remember'),
          source: z.enum(['memory', 'daily']).optional().default('daily').describe('Save to MEMORY.md or daily log'),
        },
        async execute({ content, source }, context) {
          try {
            if (source === 'daily') {
              const dailyPath = getTodayLogPath(context.directory)
              const dir = path.dirname(dailyPath)
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true })
              }
              const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16)
              const entry = `\n### ${timestamp}\n${content}\n`
              const existing = fs.existsSync(dailyPath) ? fs.readFileSync(dailyPath, 'utf-8') : '# Daily Log\n'
              fs.writeFileSync(dailyPath, existing + entry)
              return JSON.stringify({ success: true, path: dailyPath, type: 'daily' })
            } else {
              const memoryPath = path.join(context.directory, MEMORY_FILE)
              const existing = fs.existsSync(memoryPath) ? fs.readFileSync(memoryPath, 'utf-8') : '# Project Memory\n'
              const entry = `\n### ${new Date().toISOString().split('T')[0]}\n${content}\n`
              fs.writeFileSync(memoryPath, existing + entry)
              await syncMemoryIndex(context.directory)
              return JSON.stringify({ success: true, path: memoryPath, type: 'memory' })
            }
          } catch (error) {
            return JSON.stringify({ success: false, error: String(error) })
          }
        },
      }),
      memory_dream: tool({
        description: 'Run the Dream Cycle: decay stale memories, prune dead chunks, build graph edges between related topics. Run periodically or at end of long sessions.',
        args: {},
        async execute(_args, context) {
          try {
            const result = await processDreamCycle(context.directory)
            return JSON.stringify({ success: true, ...result })
          } catch (error) {
            return JSON.stringify({ success: false, error: String(error) })
          }
        },
      }),
    },
    'experimental.chat.system.transform': async (input, output) => {
      try {
        const memoryPrompt = await getMemorySummaryForSystemPrompt(directory)
        output.system = [...memoryPrompt, ...output.system]
      } catch (error) {
        console.error('[memory] system.transform error:', error)
      }
    },
    'experimental.chat.messages.transform': async (input, output) => {
      try {
        if (!output.messages || output.messages.length === 0) return
        
        // Only look at the latest user message
        const lastMessageIndex = output.messages.length - 1
        const lastMessage = output.messages[lastMessageIndex]
        
        if (lastMessage.info?.role !== 'user') return

        const textParts = lastMessage.parts?.filter((p: any) => p.type === 'text') || []
        const messageText = textParts.map((p: any) => p.text).join('\n')
        
        if (!messageText.trim()) return
        
        // Always-on semantic search (No keywords!)
        try {
          await syncMemoryIndex(directory)
          const results = await searchMemory(directory, messageText, { maxResults: 4, minScore: 0.35 })
          if (results.length > 0) {
            const contextText = results.map(r => `[${r.path}:${r.startLine}] ${r.snippet}`).join('\n\n')
            
            lastMessage.parts.push({
              type: 'text',
              text: `\n\n<system-memory-context>\nRelevant context injected from long-term memory (Hot-Cold Prioritized):\n${contextText}\n</system-memory-context>`
            } as any)
          }
        } catch (searchError) {
          console.error('[memory] semantic search error:', searchError)
        }
      } catch (error) {
        console.error('[memory] messages.transform error:', error)
      }
    },
    'experimental.session.compacting': async (input, output) => {
      try {
        const result = await processDreamCycle(directory)
        output.context.push(
          `<system-reminder>PRE-COMPACTION: Dream cycle ran. Pruned ${result.prunedCount} stale chunks, built ${result.edgesCreated} graph edges. Save any important learnings using memory_write before context is compacted.</system-reminder>`
        )
      } catch (error) {
        output.context.push(
          `<system-reminder>PRE-COMPACTION: Dream cycle failed. Use memory_write to save important learnings before context is compacted.</system-reminder>`
        )
      }
    },
  }
}

export { memorySystemPlugin as default }