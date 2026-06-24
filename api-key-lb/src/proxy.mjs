#!/usr/bin/env node
/**
 * api-key-lb — Transparent API Key Load Balancer
 *
 * Sits between any agentic system and an OpenAI-compatible API.
 * Routes requests with session-aware sticky routing for context cache affinity.
 * Falls back to alternate keys on 429s, then reverts to sticky key.
 *
 * Features:
 * - Works with any OpenAI-compatible API (z.ai, OpenRouter, OpenAI, NVIDIA NIM, etc.)
 * - Session-aware sticky routing (hashes request fingerprint → same key)
 * - Automatic 429 fallback with configurable cooldown
 * - Per-key SOCKS5 proxy support for IP-based rate limit evasion
 * - Multi-endpoint mode: serve multiple API targets on separate ports
 * - Zero-config: point your client at the proxy, it handles the rest
 * - Health endpoint for monitoring
 *
 * Usage (single endpoint):
 * API_KEYS=key1,key2 TARGET=https://api.z.ai PORT=4577 node proxy.mjs
 *
 * Or via config file:
 * node proxy.mjs --config ./api-key-lb.json
 *
 * Per-key proxy config (config file only):
 * {
 *   "keys": [
 *     { "key": "sk-xxx", "proxy": "socks5://user:pass@host:port" },
 *     { "key": "sk-yyy" },
 *     { "key": "sk-zzz", "proxy": "socks5://host2:port" }
 *   ],
 *   "target": "https://api.z.ai",
 *   "port": 4577
 * }
 *
 * Multi-endpoint config:
 * {
 *   "endpoints": [
 *     {
 *       "name": "zai",
 *       "port": 4577,
 *       "target": "https://api.z.ai",
 *       "keys": [
 *         { "key": "key1" },
 *         { "key": "key2", "proxy": "socks5://host:port" }
 *       ]
 *     },
 *     {
 *       "name": "nvidia",
 *       "port": 4578,
 *       "target": "https://integrate.api.nvidia.com",
 *       "keys": [
 *         { "key": "nvapi-xxx" },
 *         { "key": "nvapi-yyy", "proxy": "socks5://host2:port" },
 *         { "key": "nvapi-zzz", "proxy": "socks5://host3:port" }
 *       ]
 *     }
 *   ]
 * }
 *
 * Legacy single-endpoint config still works:
 * { "keys": ["k1","k2"], "target": "...", "port": 4577 }
 */

import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import dns from 'node:dns';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';
import { fileURLToPath } from 'node:url';

// ─── Config ────────────────────────────────────────────────────────────
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadConfig() {
  // 1. CLI --config flag
  const configIdx = process.argv.indexOf('--config');
  if (configIdx !== -1 && process.argv[configIdx + 1]) {
    const configPath = path.resolve(process.argv[configIdx + 1]);
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }

  // 2. ENV-based config file path
  if (process.env.API_KEY_LB_CONFIG) {
    return JSON.parse(fs.readFileSync(process.env.API_KEY_LB_CONFIG, 'utf8'));
  }

  // 3. Look for config in common locations
  const searchPaths = [
    path.join(process.cwd(), 'api-key-lb.json'),
    path.join(__dirname, '..', 'api-key-lb.json'),
    path.join(process.env.HOME || '~', '.config', 'api-key-lb', 'config.json'),
  ];
  for (const p of searchPaths) {
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
  }

  // 4. Pure env vars
  return {};
}

/**
 * Normalize keys config to array of { key, proxy? } objects.
 * Supports both legacy string arrays and new object arrays.
 */
function normalizeKeys(rawKeys) {
  if (!rawKeys) return [];
  const arr = Array.isArray(rawKeys) ? rawKeys : rawKeys.split(',').map(k => k.trim()).filter(Boolean);
  return arr.map(entry => {
    if (typeof entry === 'string') {
      return { key: entry, proxy: null };
    }
    return { key: entry.key, proxy: entry.proxy || null };
  });
}

/**
 * Parse config into an array of endpoint configs.
 * Supports both legacy single-endpoint and new multi-endpoint formats.
 */
function parseEndpoints(fileConfig) {
  const env = (key, fileKey, defaultVal) => {
    if (process.env[key]) return process.env[key];
    if (fileConfig[fileKey] !== undefined) return String(fileConfig[fileKey]);
    return defaultVal;
  };

  // Multi-endpoint mode
  if (fileConfig.endpoints && Array.isArray(fileConfig.endpoints)) {
    return fileConfig.endpoints.map(ep => ({
      name: ep.name || 'unnamed',
      port: ep.port || 4577,
      target: ep.target,
      cooldownMs: parseInt(env('COOLDOWN_MS', 'cooldown_ms', String(ep.cooldown_ms || 60000)), 10),
      sessionTTL: parseInt(env('SESSION_TTL_MS', 'session_ttl_ms', String(ep.session_ttl_ms || 3600000)), 10),
      keys: normalizeKeys(ep.keys),
    }));
  }

  // Legacy single-endpoint mode
  const rawKeys = process.env.API_KEYS || fileConfig.keys || '';
  const keyEntries = normalizeKeys(rawKeys);
  const target = env('TARGET', 'target', 'https://api.openai.com');
  const port = parseInt(env('PORT', 'port', '4577'), 10);
  const cooldownMs = parseInt(env('COOLDOWN_MS', 'cooldown_ms', '60000'), 10);
  const sessionTTL = parseInt(env('SESSION_TTL_MS', 'session_ttl_ms', '3600000'), 10);

  if (keyEntries.length === 0) return [];

  return [{
    name: 'default',
    port,
    target,
    cooldownMs,
    sessionTTL,
    keys: keyEntries,
  }];
}

const fileConfig = loadConfig();
const endpoints = parseEndpoints(fileConfig);

if (endpoints.length === 0) {
  console.error('ERROR: No API keys. Set API_KEYS=key1,key2,... or use a config file.');
  console.error('  See: api-key-lb --help');
  process.exit(1);
}

// ─── Proxy Clients (HTTP CONNECT + SOCKS5) ─────────────────────────────

/**
 * Parse a proxy URL into { type, host, port, username, password }.
 * Supports:
 *   http://[user:pass@]host:port  → HTTP CONNECT proxy (Webshare, etc.)
 *   https://[user:pass@]host:port → HTTP CONNECT proxy (TLS to proxy)
 *   socks5://[user:pass@]host:port → SOCKS5 proxy
 *   socks5h://[user:pass@]host:port → SOCKS5 proxy with DNS via proxy
 */
function parseProxyUrl(urlStr) {
 const url = new URL(urlStr);
 const protocol = url.protocol.replace(':', '');
 let type;
 if (protocol === 'http' || protocol === 'https') {
 type = 'http_connect';
 } else if (protocol === 'socks5' || protocol === 'socks5h') {
 type = 'socks5';
 } else {
 throw new Error(`Unsupported proxy protocol: ${protocol}. Use http://, socks5://, or socks5h://`);
 }
 return {
 type,
 host: url.hostname,
 port: parseInt(url.port || (type === 'http_connect' ? '80' : '1080'), 10),
 username: url.username || null,
 password: url.password || null,
 resolveDns: protocol === 'socks5h',
 };
}

/**
 * Create a TCP connection through an HTTP CONNECT proxy.
 * Returns a Promise<net.Socket> that resolves when the tunnel is established.
 */
function connectViaHttpConnect(proxyConfig, targetHost, targetPort) {
 return new Promise((resolve, reject) => {
 const socket = net.connect(proxyConfig.port, proxyConfig.host, () => {
 // Build CONNECT request
 const auth = (proxyConfig.username && proxyConfig.password)
 ? 'Proxy-Authorization: Basic ' + Buffer.from(`${proxyConfig.username}:${proxyConfig.password}`).toString('base64') + '\r\n'
 : '';
 const connectReq = `CONNECT ${targetHost}:${targetPort} HTTP/1.1\r\nHost: ${targetHost}:${targetPort}\r\n${auth}\r\n`;
 socket.write(connectReq);
 });

 socket.on('error', reject);

 let responseBuf = '';
 socket.on('data', function handler(data) {
 responseBuf += data.toString('utf8');
 // Wait for the full HTTP response headers (ends with \r\n\r\n)
 const headerEnd = responseBuf.indexOf('\r\n\r\n');
 if (headerEnd === -1) return;

 socket.removeListener('data', handler);
 const headerPart = responseBuf.slice(0, headerEnd);
 const statusLine = headerPart.split('\r\n')[0];

 // Parse: HTTP/1.1 200 Connection Established
 if (statusLine.includes('200')) {
 // Tunnel established — discard any extra data after headers
 const extraData = responseBuf.slice(headerEnd + 4);
 if (extraData.length > 0) {
 // Shouldn't happen with CONNECT but handle it
 socket.unshift(Buffer.from(extraData, 'utf8'));
 }
 resolve(socket);
 } else {
 socket.destroy();
 reject(new Error(`HTTP CONNECT failed: ${statusLine}`));
 }
 });
 });
}

/**
 * Create a TCP connection through a SOCKS5 proxy.
 * Returns a Promise<net.Socket> that resolves when the proxy tunnel is established.
 */
function connectViaSocks5(socksConfig, targetHost, targetPort) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(socksConfig.port, socksConfig.host, () => {
      // SOCKS5 greeting
      const hasAuth = socksConfig.username && socksConfig.password;
      const greeting = Buffer.alloc(hasAuth ? 3 : 2);
      greeting[0] = 0x05; // SOCKS version 5
      greeting[1] = 0x01; // 1 auth method
      greeting[2] = hasAuth ? 0x02 : 0x00; // 0x02=Username/Password, 0x00=No auth
      socket.write(greeting);
    });

    socket.on('error', reject);

    let state = 'greeting';

    socket.on('data', function handler(data) {
      if (state === 'greeting') {
        if (data.length < 2 || data[0] !== 0x05) {
          socket.destroy();
          reject(new Error('Invalid SOCKS5 greeting response'));
          return;
        }

        const method = data[1];
        if (method === 0x02 && socksConfig.username) {
          // Username/Password auth (RFC 1929)
          const userBuf = Buffer.from(socksConfig.username, 'utf8');
          const passBuf = Buffer.from(socksConfig.password, 'utf8');
          const authBuf = Buffer.alloc(3 + userBuf.length + passBuf.length);
          authBuf[0] = 0x01; // Auth version
          authBuf[1] = userBuf.length;
          userBuf.copy(authBuf, 2);
          authBuf[2 + userBuf.length] = passBuf.length;
          passBuf.copy(authBuf, 3 + userBuf.length);
          socket.write(authBuf);
          state = 'auth';
        } else if (method === 0x00) {
          sendConnectRequest(socket, targetHost, targetPort, socksConfig.resolveDns);
          state = 'connect';
        } else {
          socket.destroy();
          reject(new Error(`SOCKS5 server chose unsupported auth method: 0x${method.toString(16)}`));
        }
      } else if (state === 'auth') {
        if (data.length < 2 || data[1] !== 0x00) {
          socket.destroy();
          reject(new Error('SOCKS5 authentication failed'));
          return;
        }
        sendConnectRequest(socket, targetHost, targetPort, socksConfig.resolveDns);
        state = 'connect';
      } else if (state === 'connect') {
        if (data.length < 4 || data[0] !== 0x05) {
          socket.destroy();
          reject(new Error('Invalid SOCKS5 connect response'));
          return;
        }
        const rep = data[1];
        const repMessages = {
          0x00: 'succeeded',
          0x01: 'SOCKS server failure',
          0x02: 'connection not allowed',
          0x03: 'network unreachable',
          0x04: 'host unreachable',
          0x05: 'connection refused',
          0x06: 'TTL expired',
          0x07: 'command not supported',
          0x08: 'address type not supported',
        };
        if (rep !== 0x00) {
          socket.destroy();
          reject(new Error(`SOCKS5 connect failed: ${repMessages[rep] || `code 0x${rep.toString(16)}`}`));
          return;
        }
        socket.removeListener('data', handler);
        resolve(socket);
      }
    });
  });
}

/**
 * Send SOCKS5 CONNECT request.
 * socks5h:// sends domain as-is (type 0x03), socks5:// resolves locally (type 0x01).
 */
function sendConnectRequest(socket, host, port, resolveDns) {
  if (resolveDns) {
    const hostBuf = Buffer.from(host, 'utf8');
    const buf = Buffer.alloc(6 + hostBuf.length);
    buf[0] = 0x05; // SOCKS version
    buf[1] = 0x01; // CONNECT command
    buf[2] = 0x00; // Reserved
    buf[3] = 0x03; // Domain name address type
    buf[4] = hostBuf.length;
    hostBuf.copy(buf, 5);
    buf.writeUInt16BE(port, 5 + hostBuf.length);
    socket.write(buf);
  } else {
    dns.lookup(host, 4, (err, address) => {
      if (err) {
        socket.destroy();
        return;
      }
      const buf = Buffer.alloc(10);
      buf[0] = 0x05;
      buf[1] = 0x01;
      buf[2] = 0x00;
      buf[3] = 0x01; // IPv4
      const octets = address.split('.').map(Number);
      buf[4] = octets[0];
      buf[5] = octets[1];
      buf[6] = octets[2];
      buf[7] = octets[3];
      buf.writeUInt16BE(port, 8);
      socket.write(buf);
    });
  }
}

// ─── Per-Endpoint State & Logic ────────────────────────────────────────

function createEndpoint(ep) {
  const keyState = ep.keys.map((entry, i) => ({
    id: i,
    key: entry.key,
    proxy: entry.proxy ? parseProxyUrl(entry.proxy) : null,
    proxyUrl: entry.proxy || null,
    throttledUntil: 0,
    requestCount: 0,
    errorCount: 0,
    cacheHits: 0,
  }));

  const sessionKeyMap = new Map();
  const SESSION_MAX = 2000;

  function hashToKeyIndex(str) {
    const hash = crypto.createHash('sha256').update(str).digest();
    return hash[0] % keyState.length;
  }

  function extractSessionId(body) {
    if (!body || body.length === 0) return null;
    try {
      const json = JSON.parse(body.toString('utf8'));
      const candidates = [
        json.session_id, json.sessionId,
        json.conversation_id, json.conversationId,
        json.thread_id,
      ];
      for (const c of candidates) {
        if (c && typeof c === 'string') return c;
      }
      const msgs = json.messages || [];
      for (const msg of msgs) {
        if (msg.custom_fields?.session_id) return msg.custom_fields.session_id;
        if (msg.metadata?.session_id) return msg.metadata.session_id;
      }
      if (msgs.length > 0) {
        const systemMsg = msgs.find(m => m.role === 'system');
        if (systemMsg) {
          return `${json.model || ''}:${systemMsg.content.slice(0, 500)}`;
        }
      }
    } catch { /* not JSON */ }
    return null;
  }

  function pruneSessions() {
    if (sessionKeyMap.size <= SESSION_MAX) return;
    const entries = [...sessionKeyMap.entries()];
    sessionKeyMap.clear();
    entries.slice(-Math.floor(SESSION_MAX / 2)).forEach(([k, v]) => sessionKeyMap.set(k, v));
  }

  function getKeyForSession(sessionId) {
    let stickyIndex;
    if (sessionId && sessionKeyMap.has(sessionId)) {
      stickyIndex = sessionKeyMap.get(sessionId);
    } else if (sessionId) {
      stickyIndex = hashToKeyIndex(sessionId);
      sessionKeyMap.set(sessionId, stickyIndex);
      pruneSessions();
    } else {
      stickyIndex = -1;
    }

    const now = Date.now();
    if (stickyIndex >= 0) {
      const sticky = keyState[stickyIndex];
      if (sticky.throttledUntil <= now) {
        return { state: sticky, isSticky: true };
      }
      console.log(`[${ep.name}] [STICKY] Key #${sticky.id} throttled, trying alternate for session ${sessionId?.slice(0, 30)}...`);
    }

    for (let i = 0; i < keyState.length; i++) {
      if (keyState[i].throttledUntil <= now) {
        return { state: keyState[i], isSticky: false };
      }
    }

    const soonest = keyState.reduce((best, s) =>
      s.throttledUntil < best.throttledUntil ? s : best
    );
    return { state: soonest, isSticky: false };
  }

  function markThrottled(state, retryAfterMs) {
    state.throttledUntil = Date.now() + (retryAfterMs || ep.cooldownMs);
    state.errorCount++;
    console.log(`[${ep.name}] [THROTTLE] Key #${state.id} throttled until ${new Date(state.throttledUntil).toISOString()}`);
  }

  // ─── Request Handler ───────────────────────────────────────────────────
  function handleRequest(req, res) {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      const sessionId = extractSessionId(body);
      const { state: initialState, isSticky } = getKeyForSession(sessionId);
      const attempts = [];

      function tryRequest(ks, wasSticky) {
        attempts.push(ks.id);
        ks.requestCount++;

        if (sessionId && attempts.length === 1) {
          console.log(`[${ep.name}] [ROUTE] session=${sessionId.slice(0, 30)}... → key #${ks.id} (${wasSticky ? 'sticky' : 'fallback'})${ks.proxy ? ` via ${ks.proxy.type}://${ks.proxy.host}:${ks.proxy.port}` : ' direct'}`);
        }

        const targetUrl = new URL(req.url, ep.target);
        const headers = { ...req.headers };
        headers['authorization'] = `Bearer ${ks.key}`;
        headers['host'] = targetUrl.host;
        delete headers['connection'];

        const targetHostname = targetUrl.hostname;
        const targetPort = targetUrl.port || 443;

        function makeRequest(socket) {
          const options = {
            hostname: targetHostname,
            port: targetPort,
            path: targetUrl.pathname + targetUrl.search,
            method: req.method,
            headers,
            socket,
            agent: false,
          };

          const proxyReq = https.request(options, (proxyRes) => {
            if (proxyRes.statusCode === 429) {
              const retryAfter = parseInt(proxyRes.headers['retry-after'] || '0', 10);
              const retryAfterMs = retryAfter > 0 ? retryAfter * 1000 : ep.cooldownMs;
              markThrottled(ks, retryAfterMs);

              const drainChunks = [];
              proxyRes.on('data', c => drainChunks.push(c));
              proxyRes.on('end', () => {
                if (attempts.length < keyState.length) {
                  const { state: nextKey } = getKeyForSession(sessionId);
                  console.log(`[${ep.name}] [RETRY] 429 on key #${ks.id}, falling back to key #${nextKey.id}`);
                  tryRequest(nextKey, false);
                } else {
                  console.log(`[${ep.name}] [FAIL] All keys exhausted for ${req.method} ${req.url}`);
                  res.writeHead(proxyRes.statusCode, proxyRes.headers);
                  res.end(Buffer.concat(drainChunks));
                }
              });
              return;
            }

            const cacheHeader = proxyRes.headers['x-cache'] || proxyRes.headers['x-cached'];
            if (cacheHeader === 'HIT' || cacheHeader === 'hit') {
              ks.cacheHits++;
            }

            if (proxyRes.statusCode >= 500) {
              console.log(`[${ep.name}] [ERROR] Key #${ks.id} got ${proxyRes.statusCode} for ${req.method} ${req.url}`);
            } else if (attempts.length > 1) {
              console.log(`[${ep.name}] [OK] Key #${ks.id} succeeded after ${attempts.length} attempts`);
            }

            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            proxyRes.pipe(res);
          });

          proxyReq.on('error', (err) => {
            console.error(`[${ep.name}] [ERROR] Key #${ks.id} request failed:`, err.message);
            if (socket && !socket.destroyed) socket.destroy();
            if (attempts.length < keyState.length) {
              const { state: nextKey } = getKeyForSession(sessionId);
              tryRequest(nextKey, false);
            } else {
              res.writeHead(502, { 'content-type': 'application/json' });
              res.end(JSON.stringify({ error: 'proxy_error', message: err.message }));
            }
          });

          if (body.length > 0) proxyReq.write(body);
          proxyReq.end();
        }

 // Route through proxy if configured for this key
 if (ks.proxy) {
 const connectFn = ks.proxy.type === 'http_connect'
 ? () => connectViaHttpConnect(ks.proxy, targetHostname, parseInt(targetPort, 10))
 : () => connectViaSocks5(ks.proxy, targetHostname, parseInt(targetPort, 10));

 connectFn()
 .then(sock => makeRequest(sock))
 .catch(err => {
 console.error(`[${ep.name}] [${ks.proxy.type === 'http_connect' ? 'HTTP-CONNECT' : 'SOCKS5'}] Key #${ks.id} proxy ${ks.proxy.host}:${ks.proxy.port} failed: ${err.message}`);
 if (attempts.length < keyState.length) {
 const { state: nextKey } = getKeyForSession(sessionId);
 console.log(`[${ep.name}] [RETRY] Proxy fail on key #${ks.id}, falling back to key #${nextKey.id}`);
 tryRequest(nextKey, false);
 } else {
 res.writeHead(502, { 'content-type': 'application/json' });
 res.end(JSON.stringify({ error: 'proxy_error', message: err.message }));
 }
 });
 } else {
 makeRequest(null);
 }
      }

      tryRequest(initialState, isSticky);
    });
  }

  // ─── Health Endpoint ───────────────────────────────────────────────────
  function handleHealth(req, res) {
    const now = Date.now();
    const info = keyState.map(s => ({
      id: s.id,
      key: s.key.slice(0, 8) + '...',
      proxy: s.proxy ? `${s.proxy.host}:${s.proxy.port}` : 'direct',
      requests: s.requestCount,
      errors: s.errorCount,
      cache_hits: s.cacheHits,
      status: s.throttledUntil > now ? 'throttled' : 'ready',
    }));
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({
      endpoint: ep.name,
      status: 'ok',
      target: ep.target.replace(/\/\/[^@]+@/, '//***@'),
      keys: info,
      sessions: sessionKeyMap.size,
      uptime_ms: process.uptime() * 1000 | 0,
    }, null, 2));
  }

  return { handleRequest, handleHealth, keyState, sessionKeyMap };
}

// ─── Create endpoints & servers ────────────────────────────────────────
const allEndpoints = [];

for (const ep of endpoints) {
  if (ep.keys.length === 0) {
    console.error(`ERROR: Endpoint "${ep.name}" has no API keys. Skipping.`);
    continue;
  }

  const { handleRequest, handleHealth, keyState, sessionKeyMap } = createEndpoint(ep);

  allEndpoints.push({ name: ep.name, keyState, sessionKeyMap });

  const server = http.createServer((req, res) => {
    if (req.url === '/health' && req.method === 'GET') {
      return handleHealth(req, res);
    }
    handleRequest(req, res);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[ERROR] [${ep.name}] Port ${ep.port} already in use — is another instance running?`);
      console.error(`[ERROR] [${ep.name}] Skipping endpoint. Existing service on :${ep.port} will continue.`);
    } else {
      console.error(`[ERROR] [${ep.name}] Server error:`, err.message);
    }
  });

  server.listen(ep.port, '127.0.0.1', () => {
    console.log(`[START] [${ep.name}] api-key-lb proxy listening on http://127.0.0.1:${ep.port}`);
    console.log(`[START] [${ep.name}] ${ep.keys.length} key(s) loaded`);
    const proxyKeys = keyState.filter(s => s.proxy);
    if (proxyKeys.length > 0) {
      console.log(`[START] [${ep.name}] ${proxyKeys.length} key(s) with SOCKS5 proxy:`);
      for (const pk of proxyKeys) {
        console.log(`[START] [${ep.name}]   Key #${pk.id} → ${pk.proxy.host}:${pk.proxy.port}${pk.proxy.username ? ' (auth)' : ''}`);
      }
    }
    console.log(`[START] [${ep.name}] Target: ${ep.target}`);
    console.log(`[START] [${ep.name}] Routing: session-aware sticky`);
    console.log(`[START] [${ep.name}] Cooldown: ${ep.cooldownMs}ms`);
    console.log(`[START] [${ep.name}] Health: http://127.0.0.1:${ep.port}/health`);
  });
}

// ─── Global Status Log ─────────────────────────────────────────────────

// Global status log every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const { name, keyState, sessionKeyMap } of allEndpoints) {
    const status = keyState.map(s => ({
      id: s.id,
      reqs: s.requestCount,
      errs: s.errorCount,
      cache: s.cacheHits,
      proxy: s.proxy ? `${s.proxy.host}:${s.proxy.port}` : 'direct',
      status: s.throttledUntil > now ? `throttled ${((s.throttledUntil - now) / 1000)|0}s` : 'ready',
    }));
    console.log(`[STATUS] [${name}] ${JSON.stringify(status)} sessions=${sessionKeyMap.size}`);
  }
}, 300000);
