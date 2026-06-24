#!/usr/bin/env node
import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { connectDb, getDefaultDbPath, getTask, appendEvent } from './kanban.mjs'

const SESSION_DB = process.env.KIMAKI_DISCORD_SESSIONS_DB
const STALL_MINUTES = parseInt(process.env.KIMAKI_KANBAN_STALL_MINUTES || '2', 10)
const CHECK_INTERVAL = parseInt(process.env.KIMAKI_KANBAN_STALL_INTERVAL || '30', 10) * 1000
const DRY_RUN = process.argv.includes('--dry-run')

function getDefaultSessionDbPath() {
    const home = process.env.HOME || process.env.USERPROFILE
    return `${home}/.kimaki/discord-sessions.db`
}

const dbPath = getDefaultDbPath()
const sessionDbPath = SESSION_DB || getDefaultSessionDbPath()

function isSessionStalled(sessionId) {
    if (!sessionId || !existsSync(sessionDbPath)) return true
    try {
        const sdb = new Database(sessionDbPath)
        sdb.exec('PRAGMA journal_mode = WAL')
        const recent = sdb.query(`
            SELECT timestamp FROM session_events
            WHERE session_id = ?
            ORDER BY timestamp DESC LIMIT 1
        `).get(sessionId)
        sdb.close()
        if (!recent) return true
        const idleMs = Date.now() - recent.timestamp
        return idleMs > STALL_MINUTES * 60 * 1000
    } catch {
        return true
    }
}

async function reviveOnce() {
    if (!existsSync(dbPath)) return 0
    const db = connectDb(dbPath)
    
    const stalledRows = db.query(`
        SELECT t.id, t.session_id, t.started_at
        FROM tasks t
        WHERE t.status = 'running'
        AND t.started_at IS NOT NULL
        AND t.started_at < ?
        ORDER BY t.priority DESC, t.created_at ASC
        LIMIT 1
    `).all(Math.floor(Date.now() / 1000) - STALL_MINUTES * 60)
    
    if (!stalledRows.length) { db.close(); return 0 }
    
    const task = stalledRows[0]
    const sessionId = task.session_id
    const stallAge = Math.floor((Date.now() / 1000 - task.started_at) / 60)
    const stalled = isSessionStalled(sessionId)
    
    if (!stalled) { db.close(); return 0 }
    
    const full = getTask(db, task.id)
    db.close()
    
    if (DRY_RUN) {
        console.log(`[DRY] would revive ${task.id} (stalled ${stallAge}min, session=${sessionId || 'none'})`)
        return 1
    }
    
    console.log(`[REVIVE] ${task.id}: stalled ${stallAge}min (session=${sessionId || 'none'}), resetting to ready`)
    
    const db2 = connectDb(dbPath)
    const ts = Math.floor(Date.now() / 1000)
    db2.query(`UPDATE task_runs SET status = 'done', outcome = 'failed', ended_at = ?, error = 'stalled ${stallAge}min — revived' WHERE task_id = ? AND status = 'running'`)
        .run(ts, task.id)
    db2.query(`UPDATE tasks SET status = 'ready', consecutive_failures = 0, started_at = NULL, session_id = NULL, last_failure_error = NULL, cooldown_until = NULL WHERE id = ?`)
        .run(task.id)
    appendEvent(db2, task.id, 'revived', { stallAge, sessionId })
    // Add a breadcrumb so the next worker sees this is a continuation
    db2.query('INSERT INTO task_comments (task_id, author, body, created_at) VALUES (?, ?, ?, ?)').run(task.id, 'system', `Previous session timed out after ${stallAge}min — continue from where you left off`, Math.floor(Date.now() / 1000))
    db2.close()
    
    return 1
}

const revived = await reviveOnce()
if (revived) console.log(`revival tick: ${revived} task(s) revived`)

if (process.argv.includes('--once')) process.exit(0)

setInterval(async () => {
    const n = await reviveOnce()
    if (n) console.log(`revival tick: ${n} task(s) revived`)
}, CHECK_INTERVAL)
