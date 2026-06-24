#!/usr/bin/env bun
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { connectDb, getDefaultDbPath, initDb, listEventsAfter } from './kanban.mjs'

const args = process.argv.slice(2)

function parseFlags(argv) {
    const flags = { interval: '10', once: false }
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i]
        if (arg === '--once') flags.once = true
        else if (arg.startsWith('--')) { flags[arg.slice(2)] = argv[i + 1]; i++ }
    }
    return flags
}

const flags = parseFlags(args)
const dbPath = flags.db || process.env.KIMAKI_KANBAN_DB || getDefaultDbPath()
const thread = flags.thread || process.env.KIMAKI_KANBAN_NOTIFY_THREAD
const channel = flags.channel || process.env.KIMAKI_KANBAN_NOTIFY_CHANNEL
const agent = flags.agent || process.env.KIMAKI_KANBAN_NOTIFY_AGENT || 'general'
const statePath = flags.state || resolve(dirname(dbPath), 'kanban-bridge-state.json')

initDb(dbPath)

function readState() {
    if (!existsSync(statePath)) return { lastEventId: 0 }
    try { return JSON.parse(readFileSync(statePath, 'utf8')) } catch { return { lastEventId: 0 } }
}

function writeState(state) {
    writeFileSync(statePath, JSON.stringify(state, null, 2))
}

function formatEvent(e) {
    const payload = e.payload ? JSON.parse(e.payload) : {}
    if (e.kind === 'completed') return `Kanban task completed: **${e.title}** (${e.task_id})\n${payload.summary || payload.result || ''}`
    if (e.kind === 'blocked' || e.kind === 'gave_up') return `Kanban task blocked: **${e.title}** (${e.task_id})\n${payload.reason || payload.error || 'Needs attention.'}`
    return `Kanban event: **${e.title}** (${e.task_id}) — ${e.kind}`
}

function sendDiscord(message) {
    if (!thread && !channel) {
        console.log(message)
        return
    }
    const base = ['send', '--prompt', message, '--notify-only', '--agent', agent]
    const cmd = thread ? [...base, '--thread', thread] : [...base, '--channel', channel]
    const result = spawnSync('kimaki', cmd, { encoding: 'utf8' })
    if (result.status !== 0) throw new Error(result.stderr || result.stdout || 'kimaki send failed')
}

function poll() {
    const state = readState()
    const db = connectDb(dbPath)
    const events = listEventsAfter(db, state.lastEventId, { kinds: ['completed', 'blocked', 'gave_up'] })
    db.close()
    for (const event of events) {
        sendDiscord(formatEvent(event))
        state.lastEventId = Math.max(state.lastEventId, event.id)
    }
    writeState(state)
    return events.length
}

const n = poll()
if (n) console.log(`sent ${n} notification(s)`)
if (!flags.once) setInterval(poll, Number(flags.interval) * 1000)
