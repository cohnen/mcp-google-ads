import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createTask, linkTasks, connectDb, initDb } from './kanban.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const TEMPLATES_DIR = resolve(__dirname, '..', 'templates')

function parseYaml(text) {
    const lines = text.split('\n')
    const result = { variables: [], tasks: [] }
    let section = null
    let currentTask = null
    let currentVar = null
    let inBlock = false
    let blockKey = null
    let blockIndent = 0
    let blockLines = []

    function finishBlock() {
        if (blockKey && currentTask) {
            currentTask[blockKey] = blockLines.join('\n').trim()
        }
        inBlock = false
        blockKey = null
        blockLines = []
    }

    for (let i = 0; i < lines.length; i++) {
        const raw = lines[i]
        const trimmed = raw.trimEnd()
        if (trimmed === '' || trimmed.startsWith('#')) continue

        const indent = raw.length - raw.trimStart().length

        if (inBlock) {
            if (indent > blockIndent || trimmed === '') {
                blockLines.push(trimmed === '' ? '' : trimmed.trimStart())
                continue
            }
            finishBlock()
        }

        if (trimmed === 'variables:') { section = 'variables'; continue }
        if (trimmed === 'tasks:') { section = 'tasks'; continue }

        if (section === null) {
            const m = trimmed.match(/(\w+):\s*(.*)$/)
            if (m) result[m[1]] = m[2]
            continue
        }

        if (section === 'variables') {
            const nameMatch = trimmed.match(/-\s*name:\s*(.+)$/)
            if (nameMatch) {
                currentVar = { name: nameMatch[1] }
                result.variables.push(currentVar)
                continue
            }
            if (currentVar) {
                const kv = trimmed.match(/(\w+):\s*(.+)$/)
                if (kv) {
                    const val = kv[2]
                    if (val === 'true') currentVar[kv[1]] = true
                    else if (val === 'false') currentVar[kv[1]] = false
                    else currentVar[kv[1]] = val
                }
            }
            continue
        }

        if (section === 'tasks') {
            const taskStart = trimmed.match(/-\s*id:\s*(.+)$/)
            if (taskStart) {
                currentTask = { id: taskStart[1], parents: [], skills: [], priority: 1 }
                result.tasks.push(currentTask)
                currentVar = null
                continue
            }
            if (currentTask) {
                const kv = trimmed.match(/(\w+):\s*(.*)$/)
                if (kv) {
                    const key = kv[1]
                    const val = kv[2]
                    if (key === 'parents') {
                        currentTask.parents = val.replace(/[\[\]]/g, '').split(',').map(s => s.trim()).filter(Boolean)
                    } else if (key === 'skills') {
                        currentTask.skills = val.replace(/[\[\]]/g, '').split(',').map(s => s.trim()).filter(Boolean)
                    } else if (key === 'priority') {
                        currentTask.priority = parseInt(val, 10) || 1
                    } else if (key === 'required') {
                        currentTask.required = val === 'true'
                    } else if (key === 'body') {
                        inBlock = true
                        blockKey = 'body'
                        blockIndent = indent
                        blockLines = []
                    } else {
                        currentTask[key] = val
                    }
                }
            }
        }
    }

    finishBlock()
    return result
}

function interpolate(template, vars) {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
        return vars[key] !== undefined ? vars[key] : `{{${key}}}`
    })
}

// CMO brand files — maps to the progressive-enhancement ladder (L0→L4)
const BRAND_FILES = [
    'voice-profile.md',
    'audience.md',
    'competitors.md',
    'landscape.md',
    'positioning.md',
    'creative-kit.md',
    'keyword-plan.md',
    'stack.md',
    'assets.md',
    'learnings.md',
]

// Maps brand files to template variables — if a brand file exists, skip that question
const BRAND_FILE_TO_VARS = {
    'voice-profile.md':  ['product', 'vertical'],
    'audience.md':       ['audience_hint'],
    'competitors.md':    ['competitor_hint'],
    'positioning.md':    ['product', 'vertical'],
    'website_url':       ['website_url'],
}

// Interview questions for the CMO pipeline — these map to template variables
const INTERVIEW_QUESTIONS = [
    {
        header: 'product',
        question: "What's your product or service?",
        var: 'product',
        required: true,
    },
    {
        header: 'vertical',
        question: 'What industry or vertical are you in?',
        var: 'vertical',
        required: false,
        default: 'tech',
    },
    {
        header: 'audience',
        question: "Who's your target audience? (e.g. 'campers who overpay for gear', 'busy lawyers drowning in paperwork')",
        var: 'audience_hint',
        required: false,
        skip_if_file: 'audience.md',
    },
    {
        header: 'website',
        question: 'Do you have a website URL? If so, paste it — I can extract your voice and visual style from it.',
        var: 'website_url',
        required: false,
        skip_if_file: 'voice-profile.md',
    },
    {
        header: 'competitors',
        question: 'Any competitors you know of? (comma-separated list, or "none" to research from scratch)',
        var: 'competitor_hint',
        required: false,
        skip_if_file: 'competitors.md',
    },
    {
        header: 'launch_date',
        question: 'Target launch date? (YYYY-MM-DD, or "none" for no deadline)',
        var: 'launch_date',
        required: false,
    },
    {
        header: 'platforms',
        question: 'Which social platforms matter most? (comma-separated, default: twitter,linkedin,instagram)',
        var: 'platforms',
        required: false,
        default: 'twitter,linkedin,instagram',
    },
    {
        header: 'content_count',
        question: 'How many cornerstone SEO articles should I plan? (default: 3)',
        var: 'content_count',
        required: false,
        default: '3',
    },
]

/**
 * Detect which CMO brand files are populated in a project directory.
 * A file is "populated" if it exists and is not just the default template.
 * @param {string} workdir - Project root directory
 * @returns {{ populated: string[], missing: string[], stats: object }}
 */
export function detectBrandFiles(workdir) {
    const brandDir = join(workdir, 'brand')
    const populated = []
    const missing = []
    const stats = {}

    if (!existsSync(brandDir)) {
        return { populated: [], missing: BRAND_FILES, stats: {}, level: 0 }
    }

    for (const file of BRAND_FILES) {
        const fp = join(brandDir, file)
        if (existsSync(fp)) {
            const content = readFileSync(fp, 'utf-8').trim()
            const s = statSync(fp)
            // A file is "populated" if it has meaningful content (>100 bytes) and isn't just heading stubs
            const hasBodyContent = content.split('\n').some(line => {
                const t = line.trim()
                return t !== '' && !t.startsWith('#')
            })
            const isTemplate = content.length < 100 || !hasBodyContent
            if (!isTemplate && s.size > 100) {
                populated.push(file)
                stats[file] = { size: s.size, modified: s.mtimeMs, populated: true }
            } else {
                missing.push(file)
                stats[file] = { size: s.size, modified: s.mtimeMs, populated: false, reason: 'template or empty' }
            }
        } else {
            missing.push(file)
            stats[file] = { populated: false, reason: 'not found' }
        }
    }

    // Determine CMO progressive-enhancement level
    let level = 0
    if (populated.includes('voice-profile.md')) level = 1
    if (level >= 1 && populated.includes('audience.md')) level = 2
    if (level >= 2 && populated.includes('competitors.md') && populated.includes('landscape.md') && populated.includes('positioning.md')) level = 3
    if (level >= 3 && populated.length >= 10) level = 4

    return { populated, missing, stats, level }
}

/**
 * Generate a preflight interview manifest for a template.
 * Checks: which variables already have answers (from brand files or CLI flags),
 * and returns the questions that still need answers.
 * @param {object} template - Parsed template object
 * @param {object} vars - Already-provided variables (from --var flags)
 * @param {string|null} workdir - Project directory to check for brand files
 * @returns {{ questions: object[], ready_vars: object, missing_required: string[], brand_level: number }}
 */
export function preflight(template, vars, workdir) {
    const brand = workdir ? detectBrandFiles(workdir) : { populated: [], missing: [], level: 0 }

    // Start with any vars already provided via --var flags
    const readyVars = { ...vars }
    const skipVars = new Set(Object.keys(vars))

    // Cross-reference brand files to skip their corresponding questions
    for (const [file, mappedVars] of Object.entries(BRAND_FILE_TO_VARS)) {
        for (const v of mappedVars) {
            if (brand.populated.includes(file)) {
                skipVars.add(v)
            }
        }
    }
    // If website_url was already provided or brand files exist, don't ask again
    if (brand.populated.includes('voice-profile.md') || brand.populated.includes('creative-kit.md')) {
        skipVars.add('website_url')
    }

    // Build the question list — only include variables the template actually uses
    const templateVarNames = new Set(template.variables.map(v => v.name))
    const questions = []

    for (const q of INTERVIEW_QUESTIONS) {
        if (!templateVarNames.has(q.var)) continue // skip vars not in this template
        if (skipVars.has(q.var)) continue // already answered

        // Check skip_if_file
        if (q.skip_if_file && brand.populated.includes(q.skip_if_file)) continue

        // Check if the var has a file-based prefill we can extract
        let prefill = readyVars[q.var] || null
        questions.push({
            header: q.header,
            question: q.question,
            var: q.var,
            required: q.required || false,
            default: q.default || null,
            prefill,
        })
    }

    // Check for missing required vars that have no question (edge case)
    const missingRequired = template.variables
        .filter(v => v.required && readyVars[v.name] === undefined && v.default === undefined)
        .filter(v => !questions.some(q => q.var === v.name))
        .map(v => v.name)

    return {
        questions,
        ready_vars: readyVars,
        missing_required: missingRequired,
        brand_level: brand.level,
        brand_populated: brand.populated,
        brand_missing: brand.missing,
    }
}

/**
 * Apply collected answers to produce a final vars object for stamping.
 * Merges brand-file knowledge + CLI-provided vars + interview answers.
 */
export function applyAnswers(template, workdir, cliVars, answers) {
    const brand = workdir ? detectBrandFiles(workdir) : { populated: [], missing: [] }
    const vars = { ...cliVars }

    // CLI-provided vars take priority
    for (const [k, v] of Object.entries(cliVars)) vars[k] = v

    // Interview answers fill in the rest
    for (const [k, v] of Object.entries(answers || {})) {
        if (v !== undefined && v !== null && v !== '') {
            vars[k] = v
        }
    }

    // Apply defaults for any remaining missing vars
    for (const v of template.variables) {
        if (vars[v.name] === undefined && v.default !== undefined) {
            vars[v.name] = v.default
        }
    }

    return vars
}

export function loadTemplate(nameOrPath) {
    let filePath = nameOrPath
    if (!filePath.includes('/')) {
        filePath = resolve(TEMPLATES_DIR, nameOrPath)
    }
    if (!filePath.endsWith('.yaml') && !filePath.endsWith('.yml')) {
        filePath += '.yaml'
    }
    if (!existsSync(filePath)) {
        throw new Error(`Template not found: ${filePath}. Run "kanban templates" to list available templates.`)
    }
    const content = readFileSync(filePath, 'utf-8')
    return parseYaml(content)
}

export function listTemplates() {
    try {
        return readdirSync(TEMPLATES_DIR)
            .filter(f => f.endsWith('.yaml') || f.endsWith('.yml'))
            .map(f => {
                try {
                    const tpl = parseYaml(readFileSync(resolve(TEMPLATES_DIR, f), 'utf-8'))
                    return { file: f, name: tpl.name || f.replace(/\.ya?ml$/, ''), description: tpl.description || '' }
                } catch {
                    return { file: f, name: f.replace(/\.ya?ml$/, ''), description: '(parse error)' }
                }
            })
    } catch {
        return []
    }
}

export function stampTemplate(db, template, vars, { force = false } = {}) {
    const missing = template.variables
        .filter(v => v.required && vars[v.name] === undefined && v.default === undefined)
        .map(v => v.name)
    if (missing.length) {
        throw new Error(`Missing required variables: ${missing.join(', ')}`)
    }

    const resolved = {}
    for (const v of template.variables) {
        resolved[v.name] = vars[v.name] !== undefined ? vars[v.name] : v.default
    }

    const tenant = resolved.tenant || resolved.brand || vars.tenant || vars.brand || null
    const project = resolved.project || vars.project || null

    // Dedup: exact slug match + semantic keyword overlap
    const slug = resolved.podcast_slug || resolved.slug || resolved.keyword || null
    const brand = resolved.brand || null
    if (!force && slug && brand && tenant) {
        const exactPattern = `%${slug}%`
        const exactExisting = db.query(
            `SELECT id, title, status FROM tasks
             WHERE tenant = ? AND title LIKE ? AND status NOT IN ('blocked', 'archived', 'done')
             LIMIT 5`
        ).all(tenant, exactPattern)
        if (exactExisting.length) {
            const summary = exactExisting.map(t => `  ${t.id} (${t.status}) ${t.title}`).join('\n')
            throw new Error(
                `Pipeline already exists for "${slug}" under tenant "${tenant}".\n` +
                `Existing tasks:\n${summary}\n\n` +
                `To force re-run, reset the existing tasks instead of re-stamping.`
            )
        }

        // Semantic dedup: check keyword overlap with existing tasks
        const slugWords = slug.replace(/[-_]/g, ' ').split(/\s+/).filter(w => w.length > 3)
        if (slugWords.length >= 2) {
            const allActive = db.query(
                `SELECT id, title, status FROM tasks
                 WHERE tenant = ? AND status NOT IN ('blocked', 'archived')`
            ).all(tenant)
            for (const existing of allActive) {
                const existingWords = existing.title.toLowerCase().replace(/[-_]/g, ' ').split(/\s+/).filter(w => w.length > 3)
                const overlap = slugWords.filter(w => existingWords.includes(w)).length
                const ratio = overlap / Math.max(slugWords.length, 1)
                if (ratio >= 0.7) {
                    throw new Error(
                        `Semantic duplicate: "${slug}" overlaps ${(ratio * 100).toFixed(0)}% with existing task "${existing.title}" (${existing.id}, ${existing.status}).\n` +
                        `Overlapping words: ${slugWords.filter(w => existingWords.includes(w)).join(', ')}\n\n` +
                        `To force re-run, use --force flag.`
                    )
                }
            }
        }
    }
    const idMap = {}
    const created = []

    for (const task of template.tasks) {
        const title = interpolate(task.title, resolved)
        let body = task.body ? interpolate(task.body, resolved) : null
        const dbTask = createTask(db, {
            title,
            body: null,
            assignee: task.assignee || null,
            tenant,
            project,
            priority: task.priority || 1,
            skills: task.skills || [],
            parents: [],
            status: 'ready',
        })
        if (body) {
            body = body.replace(/\{\{task_id\}\}/g, dbTask.id)
            db.query('UPDATE tasks SET body = ? WHERE id = ?').run(body, dbTask.id)
        }
        idMap[task.id] = dbTask.id
        created.push({ templateId: task.id, dbId: dbTask.id, title })
    }

    for (const task of template.tasks) {
        for (const parentId of task.parents) {
            if (idMap[parentId] && idMap[task.id]) {
                linkTasks(db, idMap[parentId], idMap[task.id])
            }
        }
    }

    for (const task of template.tasks) {
        if (task.parents.length > 0) {
            db.query("UPDATE tasks SET status = 'todo' WHERE id = ?").run(idMap[task.id])
        }
    }

    return { template: template.name, tenant, tasks: created, idMap }
}

export { parseYaml, interpolate, TEMPLATES_DIR }

/**
 * Stamp a template multiple times from a batch spec.
 * Each entry in the batch array provides variables for one pipeline instance.
 * Dedup is applied per-entry; duplicates are skipped with a warning.
 */
export function stampBatch(db, template, batchEntries, { force = false } = {}) {
    const results = []
    const skipped = []

    for (const entry of batchEntries) {
        try {
            const result = stampTemplate(db, template, entry, { force })
            results.push(result)
        } catch (err) {
            if (err.message.includes('already exists') || err.message.includes('Semantic duplicate')) {
                skipped.push({ vars: entry, reason: err.message.split('\n')[0] })
            } else {
                throw err
            }
        }
    }

    return {
        template: template.name,
        stamped: results,
        skipped,
        totalTasks: results.reduce((sum, r) => sum + r.tasks.length, 0),
    }
}
