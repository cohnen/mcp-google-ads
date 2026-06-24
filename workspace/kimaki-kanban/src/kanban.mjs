import { Database } from 'bun:sqlite'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS tasks (
    id                   TEXT PRIMARY KEY,
    title                TEXT NOT NULL,
    body                 TEXT,
    assignee             TEXT,
    status               TEXT NOT NULL DEFAULT 'ready',
    priority             INTEGER DEFAULT 0,
    created_by           TEXT,
    created_at           INTEGER NOT NULL,
    started_at           INTEGER,
    completed_at         INTEGER,
    tenant               TEXT,
    project              TEXT,
    result               TEXT,
    skills               TEXT,
    max_retries          INTEGER DEFAULT 3,
    consecutive_failures INTEGER NOT NULL DEFAULT 0,
    last_failure_error   TEXT,
    max_runtime_seconds  INTEGER DEFAULT 600,
    session_id           TEXT,
    thread_id            TEXT,
    metadata             TEXT
);

CREATE TABLE IF NOT EXISTS task_links (
    parent_id  TEXT NOT NULL,
    child_id   TEXT NOT NULL,
    link_type  TEXT NOT NULL DEFAULT 'dependency',
    PRIMARY KEY (parent_id, child_id)
);

CREATE TABLE IF NOT EXISTS task_comments (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id    TEXT NOT NULL,
    author     TEXT NOT NULL,
    body       TEXT NOT NULL,
    created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS task_events (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id    TEXT NOT NULL,
    kind       TEXT NOT NULL,
    payload    TEXT,
    created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS task_runs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id     TEXT NOT NULL,
    assignee    TEXT,
    status      TEXT NOT NULL DEFAULT 'running',
    started_at  INTEGER NOT NULL,
    ended_at    INTEGER,
    outcome     TEXT,
    summary     TEXT,
    metadata    TEXT,
    error       TEXT,
    session_id  TEXT
);

CREATE INDEX IF NOT EXISTS idx_tasks_status  ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assignee);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant ON tasks(tenant);
CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project);
CREATE INDEX IF NOT EXISTS idx_links_child ON task_links(child_id);
CREATE INDEX IF NOT EXISTS idx_links_parent ON task_links(parent_id);
CREATE INDEX IF NOT EXISTS idx_comments_task ON task_comments(task_id, created_at);
CREATE INDEX IF NOT EXISTS idx_events_task ON task_events(task_id, created_at);
CREATE INDEX IF NOT EXISTS idx_runs_task ON task_runs(task_id, started_at);
`

export function getDefaultDbPath() {
    const home = process.env.HOME || process.env.USERPROFILE || '/tmp'
    return resolve(home, '.kimaki', 'kanban.db')
}

export function initDb(dbPath) {
    const path = dbPath || getDefaultDbPath()
    mkdirSync(dirname(path), { recursive: true })
    const db = new Database(path)
    db.exec('PRAGMA journal_mode = WAL')
    db.exec('PRAGMA foreign_keys = ON')
    db.exec(SCHEMA_SQL)
    // migrations
    try { db.exec('ALTER TABLE tasks ADD COLUMN thread_id TEXT') } catch {}
    try { db.exec('ALTER TABLE tasks ADD COLUMN cooldown_until INTEGER') } catch {}
    try { db.exec('ALTER TABLE tasks ADD COLUMN project TEXT') } catch {}
    return db
}

export function connectDb(dbPath) {
    const db = new Database(dbPath || getDefaultDbPath())
    db.exec('PRAGMA journal_mode = WAL')
    db.exec('PRAGMA busy_timeout = 3000')
    return db
}

function now() { return Math.floor(Date.now() / 1000) }

export function appendEvent(db, taskId, kind, payload = null) {
    db.query('INSERT INTO task_events (task_id, kind, payload, created_at) VALUES (?, ?, ?, ?)')
        .run(taskId, kind, payload ? JSON.stringify(payload) : null, now())
}

function parseJson(value, fallback) {
    if (!value) return fallback
    try { return JSON.parse(value) } catch { return fallback }
}

export function createTask(db, { title, body, assignee, status = 'ready', priority = 0, createdBy = 'user', tenant, skills, parents = [], project = null }) {
    const id = `t_${randomUUID().slice(0, 8)}`
    const ts = now()
    const skillsJson = skills ? JSON.stringify(skills) : null
    db.query(`INSERT INTO tasks (id, title, body, assignee, status, priority, created_by, created_at, tenant, project, skills) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`) .run(
        id, title, body || null, assignee || null, status, priority, createdBy, ts, tenant || null, project || null, skillsJson,
    )
    for (const parentId of parents) {
        db.query('INSERT OR IGNORE INTO task_links (parent_id, child_id) VALUES (?, ?)') .run(parentId, id)
    }
    appendEvent(db, id, 'created', { assignee, status, parents, tenant, project })
    return { ...db.query('SELECT * FROM tasks WHERE id = ?').get(id), skills: skills || [] }
}

export function listTasks(db, { status, assignee, tenant, project, limit = 100 } = {}) {
    let sql = 'SELECT * FROM tasks WHERE 1=1'
    const params = []
    if (status) { sql += ' AND status = ?'; params.push(status) }
    if (assignee) { sql += ' AND assignee = ?'; params.push(assignee) }
    if (tenant) { sql += ' AND tenant = ?'; params.push(tenant) }
    if (project) { sql += ' AND project = ?'; params.push(project) }
    sql += ' ORDER BY priority DESC, created_at ASC LIMIT ?'
    params.push(Number(limit))
    return db.query(sql).all(...params)
}

export function getTask(db, taskId) {
    const task = db.query('SELECT * FROM tasks WHERE id = ?').get(taskId)
    if (!task) return null
    const parents = db.query('SELECT parent_id FROM task_links WHERE child_id = ?').all(taskId).map(r => r.parent_id)
    const children = db.query('SELECT child_id FROM task_links WHERE parent_id = ?').all(taskId).map(r => r.child_id)
    const comments = db.query('SELECT * FROM task_comments WHERE task_id = ? ORDER BY created_at ASC').all(taskId)
    const events = db.query('SELECT * FROM task_events WHERE task_id = ? ORDER BY created_at ASC LIMIT 50').all(taskId)
    const runs = db.query('SELECT * FROM task_runs WHERE task_id = ? ORDER BY started_at DESC').all(taskId)
    const parentResults = parents.length
        ? db.query(`SELECT id, title, status, result FROM tasks WHERE id IN (${parents.map(() => '?').join(',')})`).all(...parents)
        : []
    return { ...task, skills: parseJson(task.skills, []), metadata: parseJson(task.metadata, {}), parents, children, comments, events, runs, parentResults }
}

export function completeTask(db, taskId, { summary, result, metadata, deliverables } = {}) {
    const ts = now()
    db.query("UPDATE tasks SET status = 'done', completed_at = ?, result = ?, consecutive_failures = 0 WHERE id = ?") .run(ts, result || summary || null, taskId)

    // Merge deliverables into metadata
    const finalMetadata = { ...(metadata || {}) }
    if (deliverables && deliverables.length > 0) {
        finalMetadata.deliverables = deliverables
    }
    if (Object.keys(finalMetadata).length > 0) {
        db.query('UPDATE tasks SET metadata = ? WHERE id = ?') .run(JSON.stringify(finalMetadata), taskId)
    }

    const run = db.query("SELECT id FROM task_runs WHERE task_id = ? AND status = 'running' ORDER BY started_at DESC LIMIT 1").get(taskId)
    if (run) db.query("UPDATE task_runs SET status = 'done', outcome = 'completed', ended_at = ?, summary = ?, metadata = ? WHERE id = ?") .run(ts, summary || null, Object.keys(finalMetadata).length > 0 ? JSON.stringify(finalMetadata) : null, run.id)
    appendEvent(db, taskId, 'completed', { summary, result, deliverables: deliverables || undefined })
    promoteDependents(db, taskId)
    return getTask(db, taskId)
}

export function blockTask(db, taskId, { reason, author = 'worker' } = {}) {
    db.query("UPDATE tasks SET status = 'blocked' WHERE id = ?") .run(taskId)
    const run = db.query("SELECT id FROM task_runs WHERE task_id = ? AND status = 'running' ORDER BY started_at DESC LIMIT 1").get(taskId)
    if (run) db.query("UPDATE task_runs SET status = 'done', outcome = 'blocked', ended_at = ?, summary = ? WHERE id = ?") .run(now(), reason || null, run.id)
    if (reason) addComment(db, taskId, author, reason)
    appendEvent(db, taskId, 'blocked', { reason })
    return getTask(db, taskId)
}

export function unblockTask(db, taskId) {
    const task = db.query('SELECT * FROM tasks WHERE id = ?').get(taskId)
    if (!task || task.status !== 'blocked') return null
    const newStatus = checkDeps(db, taskId) ? 'ready' : 'todo'
    db.query('UPDATE tasks SET status = ? WHERE id = ?') .run(newStatus, taskId)
    appendEvent(db, taskId, 'unblocked', { newStatus })
    return getTask(db, taskId)
}

export function addComment(db, taskId, author, body) {
    const ts = now()
    const result = db.query('INSERT INTO task_comments (task_id, author, body, created_at) VALUES (?, ?, ?, ?)') .run(taskId, author, body, ts)
    return { id: result.lastInsertRowid, task_id: taskId, author, body, created_at: ts }
}

export function setTaskStatus(db, taskId, status) {
    const existing = db.query('SELECT id FROM tasks WHERE id = ?').get(taskId)
    if (!existing) return null
    db.query('UPDATE tasks SET status = ? WHERE id = ?') .run(status, taskId)
    appendEvent(db, taskId, 'status_changed', { status })
    return getTask(db, taskId)
}

export function assignTask(db, taskId, assignee, { skills } = {}) {
    const existing = db.query('SELECT id FROM tasks WHERE id = ?').get(taskId)
    if (!existing) return null
    if (skills) {
        db.query('UPDATE tasks SET assignee = ?, skills = ? WHERE id = ?') .run(assignee || null, JSON.stringify(skills), taskId)
    } else {
        db.query('UPDATE tasks SET assignee = ? WHERE id = ?') .run(assignee || null, taskId)
    }
    appendEvent(db, taskId, 'assigned', { assignee, skills })
    return getTask(db, taskId)
}

export function promoteTask(db, taskId, { assignee, skills, body } = {}) {
    const task = db.query('SELECT * FROM tasks WHERE id = ?').get(taskId)
    if (!task) return null
    const nextStatus = checkDeps(db, taskId) ? 'ready' : 'todo'
    db.query('UPDATE tasks SET status = ?, assignee = COALESCE(?, assignee), skills = COALESCE(?, skills), body = COALESCE(?, body) WHERE id = ?')
        .run(nextStatus, assignee || null, skills ? JSON.stringify(skills) : null, body || null, taskId)
    appendEvent(db, taskId, 'promoted', { status: nextStatus, assignee, skills })
    return getTask(db, taskId)
}

export function linkTasks(db, parentId, childId) {
    db.query('INSERT OR IGNORE INTO task_links (parent_id, child_id) VALUES (?, ?)') .run(parentId, childId)
    appendEvent(db, childId, 'linked', { parentId })
}

export function startRun(db, taskId, { assignee, sessionId } = {}) {
    const ts = now()
    const result = db.query("INSERT INTO task_runs (task_id, assignee, status, started_at, session_id) VALUES (?, ?, 'running', ?, ?)") .run(taskId, assignee || null, ts, sessionId || null)
    db.query("UPDATE tasks SET status = 'running', started_at = ?, session_id = ? WHERE id = ?") .run(ts, sessionId || null, taskId)
    appendEvent(db, taskId, 'started', { assignee, sessionId, runId: result.lastInsertRowid })
    return result.lastInsertRowid
}

export function failRun(db, taskId, error) {
    const ts = now()
    const task = db.query('SELECT consecutive_failures, max_retries FROM tasks WHERE id = ?').get(taskId)
    if (!task) return
    const failures = (task.consecutive_failures || 0) + 1
    const maxRetries = task.max_retries ?? 3
    const newStatus = failures >= maxRetries ? 'blocked' : 'ready'
    // Exponential backoff: 1min, 2min, 4min, 8min, ..., max 60min
    const backoffMinutes = Math.min(Math.pow(2, failures - 1), 60)
    const cooldownUntil = ts + backoffMinutes * 60
    db.query('UPDATE tasks SET status = ?, consecutive_failures = ?, last_failure_error = ?, cooldown_until = ?, started_at = NULL, session_id = NULL WHERE id = ?')
        .run(newStatus, failures, error, cooldownUntil, taskId)
    const run = db.query("SELECT id FROM task_runs WHERE task_id = ? AND status = 'running' ORDER BY started_at DESC LIMIT 1").get(taskId)
    if (run) db.query("UPDATE task_runs SET status = 'done', outcome = 'failed', ended_at = ?, error = ? WHERE id = ?") .run(ts, error, run.id)
    appendEvent(db, taskId, 'failed', { failures, newStatus, error, backoffMinutes, cooldownUntil })
}

function checkDeps(db, taskId) {
    const parents = db.query('SELECT parent_id FROM task_links WHERE child_id = ?').all(taskId)
    if (!parents.length) return true
    const doneParents = db.query(`SELECT COUNT(*) as cnt FROM tasks WHERE id IN (${parents.map(() => '?').join(',')}) AND status = 'done'`).get(...parents.map(p => p.parent_id))
    return doneParents.cnt === parents.length
}

function promoteDependents(db, completedTaskId) {
    const children = db.query('SELECT child_id FROM task_links WHERE parent_id = ?').all(completedTaskId)
    for (const { child_id } of children) {
        const child = db.query('SELECT status FROM tasks WHERE id = ?').get(child_id)
        if (child && child.status === 'todo' && checkDeps(db, child_id)) {
            db.query("UPDATE tasks SET status = 'ready' WHERE id = ?") .run(child_id)
            appendEvent(db, child_id, 'promoted', { reason: 'all_deps_done', trigger: completedTaskId })
        }
    }
}

export function getDispatchable(db, { tenant } = {}) {
    const now_ts = now()
    const params = [now_ts]
    let tenantClause = ''
    if (tenant) {
        tenantClause = 'AND t.tenant = ?'
        params.push(tenant)
    }
    return db.query(`
        SELECT t.* FROM tasks t
        WHERE t.status = 'ready'
        AND t.assignee IS NOT NULL
        AND (t.cooldown_until IS NULL OR t.cooldown_until <= ?)
        ${tenantClause}
        AND NOT EXISTS (
            SELECT 1 FROM task_links l
            JOIN tasks p ON p.id = l.parent_id
            WHERE l.child_id = t.id AND p.status != 'done'
        )
        ORDER BY t.priority DESC, t.created_at ASC
    `).all(...params)
}

export function countRunningTasks(db) {
    const row = db.query("SELECT COUNT(*) as cnt FROM tasks WHERE status = 'running'").get()
    return row ? row.cnt : 0
}

export function boardStats(db) {
    const rows = db.query('SELECT status, COUNT(*) as cnt FROM tasks GROUP BY status').all()
    return Object.fromEntries(rows.map(r => [r.status, r.cnt]))
}

export function archiveTask(db, taskId) {
    db.query("UPDATE tasks SET status = 'archived' WHERE id = ?") .run(taskId)
    appendEvent(db, taskId, 'archived')
}

export function listEventsAfter(db, eventId = 0, { kinds } = {}) {
    let sql = 'SELECT e.*, t.title, t.status, t.assignee, t.tenant FROM task_events e JOIN tasks t ON t.id = e.task_id WHERE e.id > ?'
    const params = [Number(eventId) || 0]
    if (kinds && kinds.length) {
        sql += ` AND e.kind IN (${kinds.map(() => '?').join(',')})`
        params.push(...kinds)
    }
    sql += ' ORDER BY e.id ASC LIMIT 100'
    return db.query(sql).all(...params)
}
