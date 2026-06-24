# Archie Mission Control
Web-based dashboard for managing OpenClaw multi-agent system configuration.

## Features
- **Agent Management**: View all configured agents, search, and select for editing
- **Config Editor**: Edit agent configurations with dropdown menus for models, themes, tools
- **Bootstrap Files**: Edit SOUL.md, MEMORY.md, IDENTITY.md, and other agent bootstrap files
- **Live Updates**: Changes are saved to the config and committed to git
- **System Logs**: View and manage system logs

## Installation
```bash
cd /Users/clawdbot/clawd/workspace/archie/mission-control
npm install
```

## Usage

### Start the server
npm start

Or for development with auto-reload:

npm run dev

The dashboard will be available at: **http://localhost:3000**

## Using Mission Control

### 1. View Agents
- Click the ** Agents** tab to see all configured agents
- Use the search box to filter agents by name or ID
- Click on any agent card to select it

### 2. Edit Agent Config
- Select an agent from the Agents tab
- Click the **️ Config** tab to edit configuration
 - Modify fields:
 - **Identity**: Name, emoji, theme
 - **Model**: Primary model and fallbacks
 - **Tools & Skills**: Tool profile and skills list
 - **Workspace**: Agent workspace path
- Click **Save Changes** to apply

### 3. Edit Bootstrap Files
- Click the ** Bootstrap Files** tab
- Click a file in the file tree to open it
- Edit the content in the text editor
- Click **Save File** to save changes

### 4. View Logs
- Click the ** Logs** tab to view system logs
- Use **Refresh** to reload logs
- Use **Clear** to clear the log buffer

## Agent Configuration Options

### Themes
- **business**: Professional business tone
- **personal**: Casual, personal style
- **project**: Project-focused configuration
- **system**: System agent configuration

### Tool Profiles
- **full**: Full tool access
- **standard**: Standard tool set
- **restricted**: Limited tool access
- **none**: No tools

### Model Options
All available models are loaded automatically from the config:
- Google Gemini (3.1, 2.5, 2.0, 1.5 series)
- Anthropic Claude (Sonnet 4.6, 4.5, Opus 4.5)
- OpenCodezen models (big-pickle, glm-5, kimi)
- NVIDIA Kimi
- ZAI models

## Security
- Config changes are committed to git with descriptive messages
- Bootstrap file edits are saved directly to workspaces
- All changes are logged

## Troubleshooting

### Server won't start
- Check if port 3000 is already in use
- Ensure Node.js and npm are installed
- Check the console for error messages

### Can't save config
- Ensure OpenClaw config is writable
- Check git status in `/Users/clawdbot/.openclaw/`
- Verify you have permission to write to config files

### Can't read bootstrap files
- Ensure agent has a workspace configured
- Check workspace directory exists and is readable
- Verify file permissions

## Architecture
mission-control/
├── index.html # Frontend UI
├── app.js # Frontend logic
├── server.js # Express backend API
├── package.json # Dependencies
└── README.md # This file

### API Endpoints
- `GET /api/agents` - List all agents
- `POST /api/config` - Update agent configuration
- `GET /api/file?agent={id}&file={name}` - Read bootstrap file
- `POST /api/save-file` - Save bootstrap file
- `GET /api/logs` - Get system logs
- `DELETE /api/logs` - Clear logs
- `GET /api/status` - Gateway status

## Development
Built with:
- Express.js (backend)
- Vanilla JavaScript (frontend)
- CSS Grid & Flexbox (responsive layout)

## Integration with Archie
Mission Control integrates with the config-manager skill:
- Uses existing config file structure
- Commits changes to git automatically
- Follows Archie's safety protocols

## Future Enhancements
- [ ] Real-time agent status monitoring
- [ ] Agent spawning/deletion UI
- [ ] Binding management (Discord/WhatsApp channels)
- [ ] Model performance analytics
- [ ] Config rollback UI
- [ ] Multi-environment support

---

**Archie Config Guardian **
*Part of the Chief of Staff multi-agent system*