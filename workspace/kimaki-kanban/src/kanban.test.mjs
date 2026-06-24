import { afterEach, expect, test } from 'bun:test'
import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { blockTask, completeTask, createTask, getDispatchable, getTask, initDb } from './kanban.mjs'

const paths = []

function testDb() {
    const path = join(tmpdir(), `kimaki-kanban-${Date.now()}-${Math.random()}.db`)
    paths.push(path, `${path}-wal`, `${path}-shm`)
    return initDb(path)
}

afterEach(() => {
    for (const path of paths.splice(0)) rmSync(path, { force: true })
})

test('child waits until parent completes', () => {
    const db = testDb()
    const parent = createTask(db, { title: 'parent', assignee: 'worker' })
    const child = createTask(db, { title: 'child', assignee: 'worker', parents: [parent.id], status: 'todo' })

    expect(getTask(db, child.id).status).toBe('todo')
    completeTask(db, parent.id, { summary: 'done' })
    expect(getTask(db, child.id).status).toBe('ready')
})

test('dispatchable excludes blocked and dependency-waiting tasks', () => {
    const db = testDb()
    const ready = createTask(db, { title: 'ready', assignee: 'worker' })
    const blocked = createTask(db, { title: 'blocked', assignee: 'worker' })
    const parent = createTask(db, { title: 'parent', assignee: 'worker' })
    createTask(db, { title: 'waiting', assignee: 'worker', parents: [parent.id], status: 'todo' })
    blockTask(db, blocked.id, { reason: 'human gate' })

    expect(getDispatchable(db).map(t => t.id)).toEqual([ready.id, parent.id])
})
