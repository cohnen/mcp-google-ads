import type { Plugin } from "@opencode-ai/plugin"
import { readFileSync, existsSync } from "fs"
import { resolve, homedir } from "path"

function injectEnvFile(envPath: string, output: { env: Record<string, string> }) {
  try {
    const content = readFileSync(envPath, "utf8")
    for (const line of content.split("\n")) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith("#")) continue
      const eq = trimmed.indexOf("=")
      if (eq === -1) continue
      const key = trimmed.slice(0, eq).trim()
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "")
      if (!output.env[key]) {
        output.env[key] = val
      }
    }
  } catch {}
}

export default (async () => {
  return {
    "shell.env": (
      _input: { cwd: string },
      output: { env: Record<string, string> },
    ) => {
      const candidates = [
        resolve(homedir(), ".config", "bird", "auth.env"),
        "/Users/clawdbot/clawd/.env",
      ]
      for (const envPath of candidates) {
        if (!existsSync(envPath)) continue
        injectEnvFile(envPath, output)
      }
      // Populate mktg-x aliases from AUTH_TOKEN/CT0
      if (output.env["AUTH_TOKEN"] && !output.env["MKTG_X_AUTH_TOKEN"]) {
        output.env["MKTG_X_AUTH_TOKEN"] = output.env["AUTH_TOKEN"]
      }
      if (output.env["CT0"] && !output.env["MKTG_X_CT0"]) {
        output.env["MKTG_X_CT0"] = output.env["CT0"]
      }
    },
  }
}) satisfies Plugin
