import { tool } from "@opencode-ai/plugin"
import { readdir, stat } from "fs/promises"
import { join } from "path"

const BUSINESSES = {
  enchantents: "businesses/nomadixgear-sa/enchantents",
  nomadixgear: "businesses/nomadixgear-sa/nomadixgear",
  aiwithjai: "businesses/aiwithjai",
  operations: "businesses/nomadixgear-sa/operations",
}

async function listDir(dirPath: string, prefix = ""): Promise<string[]> {
  const entries: string[] = []
  try {
    const files = await readdir(dirPath)
    for (const f of files) {
      const fullPath = join(dirPath, f)
      try {
        const s = await stat(fullPath)
        if (s.isDirectory()) {
          entries.push(`${prefix}${f}/`)
          if (prefix.split("/").length < 3) {
            const sub = await listDir(fullPath, `${prefix}${f}/`)
            entries.push(...sub)
          }
        } else {
          const sizeKB = Math.round(s.size / 1024)
          entries.push(`${prefix}${f} (${sizeKB}KB)`)
        }
      } catch {
        entries.push(`${prefix}${f} [error reading]`)
      }
    }
  } catch {
    entries.push(`[directory not found: ${dirPath}]`)
  }
  return entries
}

export default tool({
  description:
    "List all files in a business directory. Use this to discover what research, templates, and assets exist before loading them. Faster than load-business-context for initial discovery.",
  args: {
    business: tool
      .schema
      .enum(["enchantents", "nomadixgear", "aiwithjai", "operations"])
      .describe("Which business directory to list"),
  },
  async execute(args, context) {
    const bizPath = BUSINESSES[args.business]
    if (!bizPath) return `Unknown business: ${args.business}`

    const fullPath = join(context.worktree, bizPath)
    const entries = await listDir(fullPath)

    return `Files in ${bizPath}:\n${entries.join("\n")}`
  },
})
