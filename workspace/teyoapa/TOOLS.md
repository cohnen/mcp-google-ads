# TOOLS.md - Teyoapa Orchestrator

## Allowed
- read, write, edit, web_search, web_fetch, sessions_spawn, sessions_send, sessions_list, message, memory_search, memory_get, exec (limited)

## Denied
- gateway
- browser (use sparingly)

---

## Google Sheets - Farm Tracker
**Spreadsheet:** Bitacora Teyoapa
- **Sheet ID:** `1nTck3LAGpg7DS4BxLurvDajs636oDsVY6ZA9OhhuAmQ`
- **Token:** `/Users/clawdbot/clawd/workspace/teyoapa/google-token.json`

### Sheets
- **ficha** — Animal registry (ID, identificador, arete, nombre, especie, raza, sexo, lote, estado, fecha de nacimiento, edad, imagen, padre, madre, observaciones)
- **bitacora** — Incident journal (ID, Timestamp, fecha, ID ficha, identificador, categoria, sucesos, notas, imagen, url, especie, sexo)
- **bajas** — Deaths/removals
- **especies** — Species list
- **categorias** — Categories
- **estados** — States

### Python Script for Sheets
Use `/Users/clawdbot/clawd/workspace/teyoapa/scripts/sheet-ops.py`:

```python

# Read from sheet
python3 /Users/clawdbot/clawd/workspace/teyoapa/scripts/sheet-ops.py read ficha A1:Z100

# Read bitacora
python3 /Users/clawdbot/clawd/workspace/teyoapa/scripts/sheet-ops.py read bitacora A1:Z50

# Append to bitacora (example)
python3 /Users/clawdbot/clawd/workspace/teyoapa/scripts/sheet-ops.py append bitacora "['NEWID', '1', '23-Feb-2026', 'ID123', 'Animal Name', 'salud', 'enfermo', '', '', 'Notas', '', '', 'caprino', 'hembra']"
```

### Writing Incidents
When logging an incident:
1. Write to Google Sheets (bitacora sheet) — transparent tracking
2. Write to local memory file (`memory/YYYY-MM-DD.md`) — for ChromaDB sync
3. Heartbeat flush syncs memory → ChromaDB every 30 min

## Subagent Pattern
Thread agents spawned under `agents/teyoapa/{task}/` get:
- Reduced tool set based on specialization
- Discord thread binding
- Workspace persistence