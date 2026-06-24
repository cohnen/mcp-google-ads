import { tool } from "@opencode-ai/plugin"
import { readFile, readdir, stat } from "fs/promises"
import { join } from "path"

const BUSINESSES: Record<string, { name: string; path: string }> = {
  enchantents: {
    name: "Enchantents (B2B Luxury Glamping)",
    path: "businesses/nomadixgear-sa/enchantents",
  },
  nomadixgear: {
    name: "NomadixGear (DTC Consumer)",
    path: "businesses/nomadixgear-sa/nomadixgear",
  },
  aiwithjai: {
    name: "AI with Jai (Content & Education)",
    path: "businesses/aiwithjai",
  },
  operations: {
    name: "Operations (Finance & Shipping)",
    path: "businesses/nomadixgear-sa/operations",
  },
  madamgroovy: {
    name: "Madam Groovy (Spiritual Guidance)",
    path: "businesses/madamgroovy",
  },
}

const MAX_FILE_SIZE = 100_000
const MAX_TOTAL_SIZE = 500_000

async function safeRead(filePath: string): Promise<string> {
  try {
    const s = await stat(filePath)
    if (s.size > MAX_FILE_SIZE) {
      return `[FILE TOO LARGE: ${filePath} is ${Math.round(s.size / 1024)}KB — read it directly with the read tool]`
    }
    return await readFile(filePath, "utf-8")
  } catch {
    return `[FILE NOT FOUND: ${filePath}]`
  }
}

export default tool({
  description:
    "MANDATORY: Load business context before any business task. Reads evergreen.md, tasks.md, and relevant brand/outreach files for the specified business. Call this BEFORE responding to any message about outreach, leads, sales, marketing, operations, or revenue.",
  args: {
    business: tool
      .schema
      .enum(["enchantents", "nomadixgear", "aiwithjai", "operations", "madamgroovy"])
      .describe("Which business to load context for"),
    include_outreach: tool
      .schema
      .boolean()
      .optional()
      .describe("Include outreach/thread-tracker and brand-assets/leads (default: false)"),
    include_brand_assets: tool
      .schema
      .boolean()
      .optional()
      .describe("Include brand-assets/ directory scan (default: false)"),
    include_funnels: tool
      .schema
      .boolean()
      .optional()
      .describe("Include funnels/ directory — all funnel .md files (default: false)"),
  },
  async execute(args, context) {
    const biz = BUSINESSES[args.business]
    if (!biz) {
      return `Unknown business: ${args.business}. Available: ${Object.keys(BUSINESSES).join(", ")}`
    }

    // Set kanban tenant environment variable for subsequent commands
    process.env.KIMAKI_KANBAN_TENANT = args.business

    const worktree = context.worktree
    const bizPath = join(worktree, biz.path)
    const sections: string[] = []
    let totalSize = 0

    sections.push(`=== BUSINESS CONTEXT: ${biz.name} ===`)
    sections.push(`Path: ${biz.path}`)
    sections.push(`Kanban tenant set to: ${args.business}`)
    sections.push("")

    const evergreen = await safeRead(join(bizPath, "evergreen.md"))
    sections.push("--- EVERGREEN.MD (master brand doc) ---")
    sections.push(evergreen)
    totalSize += evergreen.length

    const tasks = await safeRead(join(bizPath, "tasks.md"))
    sections.push("")
    sections.push("--- TASKS.MD (live task registry) ---")
    sections.push(tasks)
    totalSize += tasks.length

    if (args.include_outreach) {
      const threadTracker = await safeRead(
        join(bizPath, "outreach", "thread-tracker.md"),
      )
      if (!threadTracker.startsWith("[FILE NOT FOUND")) {
        sections.push("")
        sections.push("--- OUTREACH/THREAD-TRACKER.MD ---")
        sections.push(threadTracker)
        totalSize += threadTracker.length
      }

      const socialProof = await safeRead(
        join(bizPath, "brand-assets", "social-proof.md"),
      )
      if (!socialProof.startsWith("[FILE NOT FOUND")) {
        sections.push("")
        sections.push("--- BRAND-ASSETS/SOCIAL-PROOF.MD ---")
        sections.push(socialProof)
        totalSize += socialProof.length
      }

      try {
        const leadsDir = join(bizPath, "brand-assets", "leads")
        const leadFiles = await readdir(leadsDir)
        const mdFiles = leadFiles.filter((f) => f.endsWith(".md"))
        if (mdFiles.length > 0) {
          sections.push("")
          sections.push(`--- BRAND-ASSETS/LEADS/ (${mdFiles.length} files) ---`)
          for (const f of mdFiles.slice(0, 10)) {
            if (totalSize > MAX_TOTAL_SIZE) {
              sections.push(`[TRUNCATED: reached ${MAX_TOTAL_SIZE / 1000}KB limit. Read remaining files directly.]`)
              break
            }
            const content = await safeRead(join(leadsDir, f))
            sections.push(`\n--- ${f} ---`)
            sections.push(content)
            totalSize += content.length
          }
        }
      } catch {
        // no leads directory
      }

      try {
        const templatesDir = join(bizPath, "prospecting", "outreach", "templates")
        const templateFiles = await readdir(templatesDir)
        const mdTemplates = templateFiles.filter((f) => f.endsWith(".md"))
        if (mdTemplates.length > 0) {
          sections.push("")
          sections.push(`--- PROSPECTING/OUTREACH/TEMPLATES/ (${mdTemplates.length} templates) ---`)
          sections.push(`Available templates: ${mdTemplates.join(", ")}`)
          sections.push("[Read individual templates when drafting emails]")
        }
      } catch {
        // no templates directory
      }
    }

    if (args.include_brand_assets) {
      try {
        const baDir = join(bizPath, "brand-assets")
        const baFiles = await readdir(baDir)
        const mdFiles = baFiles.filter((f) => f.endsWith(".md"))
        sections.push("")
        sections.push(`--- BRAND-ASSETS/ (${mdFiles.length} files) ---`)
        sections.push(`Available files: ${mdFiles.join(", ")}`)
        for (const f of mdFiles.slice(0, 5)) {
          if (totalSize > MAX_TOTAL_SIZE) break
          const content = await safeRead(join(baDir, f))
          sections.push(`\n--- ${f} ---`)
          sections.push(content)
          totalSize += content.length
        }
        if (mdFiles.length > 5) {
          sections.push(`\n[+${mdFiles.length - 5} more files. Read them directly as needed.]`)
        }
      } catch {
        // no brand-assets directory
      }
    }

    if (args.include_funnels) {
      try {
        const funnelsDir = join(bizPath, "funnels")
        const funnelFiles = await readdir(funnelsDir)
        const mdFunnels = funnelFiles.filter((f) => f.endsWith(".md") && f !== "README.md")
        if (mdFunnels.length > 0) {
          sections.push("")
          sections.push(`--- FUNNELS/ (${mdFunnels.length} funnels) ---`)
          for (const f of mdFunnels) {
            if (totalSize > MAX_TOTAL_SIZE) break
            const content = await safeRead(join(funnelsDir, f))
            sections.push(`\n--- ${f} ---`)
            sections.push(content)
            totalSize += content.length
          }
        }
        const readme = await safeRead(join(funnelsDir, "README.md"))
        if (!readme.startsWith("[FILE NOT FOUND")) {
          sections.push("")
          sections.push("--- FUNNELS/README.MD (routing table) ---")
          sections.push(readme)
        }
      } catch {
        // no funnels directory
      }
    }

    sections.push("")
    sections.push("=== END BUSINESS CONTEXT ===")
    sections.push(`Total size: ~${Math.round(totalSize / 1024)}KB`)

    return sections.join("\n")
  },
})
