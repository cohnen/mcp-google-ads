import type { HookHandler } from "../../src/hooks/hooks.js";
import { execSync } from "child_process";
import { existsSync, writeFileSync, readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const handler: HookHandler = async (event) => {
  if (event.type !== "agent" || event.action !== "bootstrap") {
    return;
  }

  const workspaceDir = event.context.workspaceDir;
  if (!workspaceDir) {
    console.error("[auto-memory] No workspaceDir in context, skipping");
    return;
  }

  const autoRetrievePath = join(workspaceDir, "vector_memory", "auto_retrieve.py");
  const venvPython = join(workspaceDir, "vector_memory", "venv", "bin", "python3");
  const outputPath = join(workspaceDir, "memory", "MEMORY-CONTEXT.md");

  // Check if the venv and script exist
  if (!existsSync(autoRetrievePath) || !existsSync(venvPython)) {
    console.log("[auto-memory] vector_memory not set up yet, skipping injection");
    return;
  }

  try {
    // Run auto_retrieve with --compact flag (token-efficient)
    const result = execSync(
      `"${venvPython}" "${autoRetrievePath}" --compact --status`,
      { 
        cwd: workspaceDir,
        timeout: 10000,
        encoding: "utf8"
      }
    );

    // Write to memory/MEMORY-CONTEXT.md
    const content = `# Memory Context (Auto-Injected)\n*Generated at bootstrap — do not edit manually*\n\n${result.trim()}\n`;
    writeFileSync(outputPath, content, "utf8");

    // Inject into bootstrapFiles if the array exists
    if (event.context.bootstrapFiles) {
      const alreadyInjected = event.context.bootstrapFiles.some(
        (f: any) => f.path && f.path.includes("MEMORY-CONTEXT.md")
      );
      if (!alreadyInjected) {
        event.context.bootstrapFiles.push({
          path: outputPath,
          content: content,
          basename: "MEMORY-CONTEXT.md"
        });
        console.log("[auto-memory] Injected MEMORY-CONTEXT.md into bootstrap");
      }
    }
  } catch (err) {
    // Silent fail — memory injection is best-effort, not blocking
    console.error("[auto-memory] Failed to retrieve memory context:", err instanceof Error ? err.message : String(err));
  }
};

export default handler;
