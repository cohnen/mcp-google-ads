#!/usr/bin/env node
/**
 * api-key-lb CLI — setup, status, and config management
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const command = process.argv[2] || 'help';
const args = process.argv.slice(3);

const HOME = os.homedir();
const CONFIG_DIR = path.join(HOME, '.config', 'api-key-lb');
const CONFIG_PATH = path.join(CONFIG_DIR, 'config.json');
const DEFAULT_PORT = 4577;

// ─── Commands ──────────────────────────────────────────────────────────

function cmdSetup() {
  console.log('🔧 api-key-lb setup\n');

  // 1. Ensure config dir
  fs.mkdirSync(CONFIG_DIR, { recursive: true });

  // 2. Load or create config
  let cfg = {};
  if (fs.existsSync(CONFIG_PATH)) {
    cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    console.log(`  Found existing config at ${CONFIG_PATH}`);
  } else {
    console.log(`  Creating config at ${CONFIG_PATH}`);
  }

  // Parse CLI args
  const keysArg = findArg('--keys') || findArg('-k');
  const targetArg = findArg('--target') || findArg('-t');
  const portArg = findArg('--port') || findArg('-p');

  if (keysArg) cfg.keys = keysArg;
  if (targetArg) cfg.target = targetArg;
  if (portArg) cfg.port = parseInt(portArg, 10);

  cfg.port = cfg.port || DEFAULT_PORT;

  if (!cfg.keys) {
    console.error('  ERROR: --keys required. Usage: api-key-lb setup --keys key1,key2 [--target URL] [--port PORT]');
    process.exit(1);
  }
  if (!cfg.target) {
    console.error('  ERROR: --target required. Usage: api-key-lb setup --keys key1,key2 --target https://api.z.ai');
    process.exit(1);
  }

  // Normalize keys to array
  if (typeof cfg.keys === 'string') cfg.keys = cfg.keys.split(',').map(k => k.trim());

  // 3. Write config
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
  console.log(`  ✅ Config saved (${cfg.keys.length} keys, target: ${cfg.target})`);

  // 4. Patch agentic system configs
  patchHermes(cfg);
  patchOpenCode(cfg);

  // 5. Install LaunchAgent (macOS)
  installLaunchAgent(cfg);

  console.log('\n  ✅ Setup complete. Start with: api-key-lb start');
}

function cmdStatus() {
  const port = getPort();
  try {
    const result = execSync(`curl -s http://127.0.0.1:${port}/health`, { timeout: 3000 }).toString();
    const health = JSON.parse(result);
    console.log('📊 api-key-lb status\n');
    console.log(`  Status:   ${health.status}`);
    console.log(`  Target:   ${health.target}`);
    console.log(`  Sessions: ${health.sessions}`);
    console.log(`  Uptime:   ${(health.uptime_ms / 1000 / 60).toFixed(1)} min\n`);
    for (const key of health.keys) {
      console.log(`  Key #${key.id} (${key.key}...)`);
      console.log(`    Requests: ${key.requests}  Errors: ${key.errors}  Cache hits: ${key.cache_hits}  Status: ${key.status}`);
    }
  } catch {
    console.log('❌ Proxy not running on port ' + port);
    console.log('   Start with: api-key-lb start');
  }
}

function cmdStart() {
  const port = getPort();
  // Check if already running
  try {
    const result = execSync(`curl -s http://127.0.0.1:${port}/health`, { timeout: 2000 }).toString();
    const health = JSON.parse(result);
    console.log(`✅ Already running on port ${port} (${health.keys.length} keys, ${health.sessions} sessions)`);
    return;
  } catch {
    // Not running — start it
  }

  const env = {
    ...process.env,
    API_KEY_LB_CONFIG: CONFIG_PATH,
  };

  console.log(`Starting api-key-lb on port ${port}...`);
  import(path.join(__dirname, 'src', 'proxy.mjs'));
}

function cmdStop() {
  const port = getPort();
  try {
    // Find the proxy process
    const pid = execSync(`lsof -ti:${port} -sTCP:LISTEN`, { encoding: 'utf8' }).trim();
    if (pid) {
      process.kill(parseInt(pid, 10), 'SIGTERM');
      console.log(`✅ Stopped proxy (PID ${pid})`);
    }
  } catch {
    console.log('Proxy not running');
  }
}

function cmdHelp() {
  console.log(`
api-key-lb — Transparent API Key Load Balancer

Usage:
  api-key-lb setup    --keys key1,key2 --target https://api.z.ai [--port 4577]
  api-key-lb start    Start the proxy (or show status if running)
  api-key-lb stop     Stop the proxy
  api-key-lb status   Show proxy health and key stats

Setup options:
  -k, --keys    Comma-separated API keys
  -t, --target  Target API base URL (e.g. https://api.z.ai, https://openrouter.ai/api/v1)
  -p, --port    Proxy port (default: 4577)

Config file: ~/.config/api-key-lb/config.json
LaunchAgent: ~/Library/LaunchAgents/com.api-key-lb.plist (macOS)

Environment variables (override config):
  API_KEYS=key1,key2       API keys to balance
  TARGET=https://...       Target API URL
  PORT=4577                Proxy port
  COOLDOWN_MS=60000        429 cooldown in ms
  SESSION_TTL_MS=3600000   Session sticky TTL in ms
`);
}

// ─── Config Patching ───────────────────────────────────────────────────

function patchHermes(cfg) {
  const hermesConfig = path.join(HOME, '.hermes', 'config.yaml');
  if (!fs.existsSync(hermesConfig)) {
    console.log('  ⏭ Hermes config not found — skipping');
    return;
  }

  let content = fs.readFileSync(hermesConfig, 'utf8');
  const proxyUrl = `http://127.0.0.1:${cfg.port}`;

  // Find lines like: base_url: https://api.z.ai/...
  // that match the target domain and replace with proxy
  try {
    const targetHost = new URL(cfg.target).hostname;
    const regex = new RegExp(`(base_url:\\s*)https?://${targetHost.replace(/\./g, '\\.')}`, 'g');
    if (regex.test(content)) {
      content = content.replace(regex, `$1${proxyUrl}`);
      fs.writeFileSync(hermesConfig, content);
      console.log(`  ✅ Patched Hermes config → ${proxyUrl}`);
    } else {
      console.log(`  ⏭ Hermes config doesn't reference ${targetHost} — skipping`);
    }
  } catch (e) {
    console.log(`  ⚠️  Could not patch Hermes: ${e.message}`);
  }
}

function patchOpenCode(cfg) {
  const opencodeConfig = path.join(HOME, '.config', 'opencode', 'opencode.json');
  if (!fs.existsSync(opencodeConfig)) {
    console.log('  ⏭ OpenCode config not found — skipping');
    return;
  }

  try {
    const content = JSON.parse(fs.readFileSync(opencodeConfig, 'utf8'));
    const proxyUrl = `http://127.0.0.1:${cfg.port}`;
    const targetHost = new URL(cfg.target).hostname;
    let patched = false;

    // Walk all providers — find any whose baseURL targets our API host
    if (content.provider) {
      for (const [name, provider] of Object.entries(content.provider)) {
        if (provider.options?.baseURL?.includes(targetHost) && !provider.options.baseURL.includes('127.0.0.1')) {
          // Replace the target host with proxy, keeping the path
          const originalPath = new URL(provider.options.baseURL).pathname;
          provider.options.baseURL = `${proxyUrl}${originalPath}`;
          console.log(`  ✅ Patched OpenCode provider "${name}" → ${provider.options.baseURL}`);
          patched = true;
        }
      }
    }

    if (patched) {
      fs.writeFileSync(opencodeConfig, JSON.stringify(content, null, 2));
    } else {
      console.log(`  ⏭ OpenCode config doesn't reference ${targetHost} directly — skipping`);
    }
  } catch (e) {
    console.log(`  ⚠️  Could not patch OpenCode: ${e.message}`);
  }
}

function installLaunchAgent(cfg) {
  if (process.platform !== 'darwin') {
    console.log('  ⏭ LaunchAgent only supported on macOS — skipping');
    return;
  }

  const plistPath = path.join(HOME, 'Library', 'LaunchAgents', 'com.api-key-lb.plist');
  const proxyPath = path.resolve(__dirname, 'src', 'proxy.mjs');
  const logPath = path.join(CONFIG_DIR, 'proxy.log');

  const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.api-key-lb</string>
    <key>ProgramArguments</key>
    <array>
        <string>${process.execPath}</string>
        <string>${proxyPath}</string>
    </array>
    <key>EnvironmentVariables</key>
    <dict>
        <key>API_KEY_LB_CONFIG</key>
        <string>${CONFIG_PATH}</string>
    </dict>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>${logPath}</string>
    <key>StandardErrorPath</key>
    <string>${logPath}</string>
</dict>
</plist>`;

  fs.writeFileSync(plistPath, plist);
  console.log(`  ✅ LaunchAgent installed at ${plistPath}`);

  // Unload old if exists, load new
  try {
    execSync(`launchctl unload ${plistPath} 2>/dev/null`, { stdio: 'pipe' });
  } catch {}
  try {
    execSync(`launchctl load ${plistPath}`);
    console.log('  ✅ LaunchAgent loaded (starts on login)');
  } catch (e) {
    console.log(`  ⚠️  Could not load LaunchAgent: ${e.message}`);
    console.log(`     Run manually: launchctl load ${plistPath}`);
  }
}

// ─── Helpers ───────────────────────────────────────────────────────────

function findArg(flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

function getPort() {
  if (fs.existsSync(CONFIG_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')).port || DEFAULT_PORT;
    } catch {}
  }
  return parseInt(process.env.PORT, 10) || DEFAULT_PORT;
}

// ─── Dispatch ──────────────────────────────────────────────────────────
switch (command) {
  case 'setup': cmdSetup(); break;
  case 'start': cmdStart(); break;
  case 'stop': cmdStop(); break;
  case 'status': cmdStatus(); break;
  case 'help': case '--help': case '-h': cmdHelp(); break;
  default: console.log(`Unknown command: ${command}\n`); cmdHelp(); break;
}
