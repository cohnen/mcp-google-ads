// Mission Control - Backend API Server
const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// OpenClaw config path
const CONFIG_PATH = '/Users/clawdbot/.openclaw/openclaw.json';

// Logs path
const LOGS_PATH = '/Users/clawdbot/clawd/workspace/archie/logs.txt';

// Helper: Read and parse config
async function readConfig() {
    try {
        const data = await fs.readFile(CONFIG_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading config:', error);
        throw error;
    }
}

// Helper: Write config
async function writeConfig(config) {
    try {
        await fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
    } catch (error) {
        console.error('Error writing config:', error);
        throw error;
    }
}

// Helper: Get agent by ID
function getAgentById(config, agentId) {
    return config.agents.list.find(a => a.id === agentId);
}

// Helper: Run config-manager script
async function runScript(scriptPath) {
    try {
        const { stdout, stderr } = await execAsync(scriptPath);
        return { success: true, stdout, stderr };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// GET /api/agents - List all agents
app.get('/api/agents', async (req, res) => {
    try {
        const config = await readConfig();
        const agents = config.agents.list.filter(a => a.id); // Agent list is in agents.list
        res.json({ agents });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/config - Update agent config
app.post('/api/config', async (req, res) => {
    try {
        const config = await readConfig();
        const { id, name, emoji, theme, model, fallbacks, workspace, toolsProfile, skills } = req.body;

        const agentIndex = config.agents.list.findIndex(a => a.id === id);
        if (agentIndex === -1) {
            return res.status(404).json({ error: 'Agent not found' });
        }

        // Update agent config
        const agent = config.agents.list[agentIndex];

        if (name) agent.name = name;
        if (emoji) agent.identity = agent.identity || {};
        if (emoji) agent.identity.emoji = emoji;
        if (theme) agent.identity = agent.identity || {};
        if (theme) agent.identity.theme = theme;
        if (model) agent.model = agent.model || {};
        if (model) agent.model.primary = model;
        if (fallbacks && fallbacks.length > 0) {
            agent.model = agent.model || {};
            agent.model.fallbacks = fallbacks;
        }
        if (workspace) agent.workspace = workspace;
        if (toolsProfile) {
            agent.tools = agent.tools || {};
            agent.tools.profile = toolsProfile;
        }
        if (skills && skills.length > 0) agent.skills = skills;

        // Write updated config
        await writeConfig(config);

        // Commit changes
        await execAsync('cd /Users/clawdbot/.openclaw && git add openclaw.json && git commit -m "Update agent config via Mission Control"');

        res.json({ success: true, agent });

    } catch (error) {
        console.error('Error updating config:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /api/file - Read bootstrap file
app.get('/api/file', async (req, res) => {
    try {
        const { agent, file } = req.query;

        const config = await readConfig();
        const agentConfig = getAgentById(config, agent);

        if (!agentConfig) {
            return res.status(404).json({ error: 'Agent not found' });
        }

        const workspace = agentConfig.workspace;
        if (!workspace) {
            return res.status(400).json({ error: 'Agent has no workspace configured' });
        }

        const filePath = path.join(workspace, file);

        try {
            const content = await fs.readFile(filePath, 'utf8');
            res.json({ content });
        } catch (error) {
            res.json({ error: `File not found: ${filePath}` });
        }

    } catch (error) {
        console.error('Error reading file:', error);
        res.status(500).json({ error: error.message });
    }
});

// POST /api/save-file - Save bootstrap file
app.post('/api/save-file', async (req, res) => {
    try {
        const { agent, file, content } = req.body;

        const config = await readConfig();
        const agentConfig = getAgentById(config, agent);

        if (!agentConfig) {
            return res.status(404).json({ error: 'Agent not found' });
        }

        const workspace = agentConfig.workspace;
        if (!workspace) {
            return res.status(400).json({ error: 'Agent has no workspace configured' });
        }

        const filePath = path.join(workspace, file);

        await fs.writeFile(filePath, content, 'utf8');

        res.json({ success: true, path: filePath });

    } catch (error) {
        console.error('Error saving file:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /api/logs - Get system logs
app.get('/api/logs', async (req, res) => {
    try {
        try {
            const logs = await fs.readFile(LOGS_PATH, 'utf8');
            res.json({ logs });
        } catch (error) {
            res.json({ logs: 'No logs available' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/logs - Clear logs
app.delete('/api/logs', async (req, res) => {
    try {
        await fs.writeFile(LOGS_PATH, '', 'utf8');
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/status - Gateway status
app.get('/api/status', async (req, res) => {
    try {
        const { stdout } = await execAsync('pgrep -f openclaw-gateway');
        res.json({ running: true });
    } catch (error) {
        res.json({ running: false });
    }
});

// GET /api/tasks - Get task progress for all agents
app.get('/api/tasks', async (req, res) => {
    try {
        const config = await readConfig();
        const agents = config.agents.list.filter(a => a.id && a.workspace);
        const results = [];

        for (const agent of agents) {
            const taskFile = path.join(agent.workspace, 'memory', 'active-tasks.md');
            let tasks = { done: [], inProgress: [], blocked: [], total: 0, completed: 0 };

            try {
                const content = await fs.readFile(taskFile, 'utf8');
                const lines = content.split('\n');
                for (const line of lines) {
                    const trimmed = line.trim();
                    if (trimmed.startsWith('- [x]')) {
                        const text = trimmed.replace('- [x]', '').trim();
                        tasks.done.push(text);
                        tasks.completed++;
                        tasks.total++;
                    } else if (trimmed.startsWith('- [ ]')) {
                        const text = trimmed.replace('- [ ]', '').trim();
                        const isBlocked = text.toLowerCase().includes('blocked') ||
                                         text.toLowerCase().includes('waiting for') ||
                                         text.toLowerCase().includes('need ');
                        if (isBlocked) {
                            tasks.blocked.push(text);
                        } else {
                            tasks.inProgress.push(text);
                        }
                        tasks.total++;
                    }
                }
            } catch (e) {
                // No active-tasks.md — skip
            }

            results.push({
                id: agent.id,
                name: agent.name || agent.id,
                emoji: (agent.identity && agent.identity.emoji) || '🤖',
                workspace: agent.workspace,
                tasks
            });
        }

        res.json({ agents: results });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🔧 Archie Mission Control running at http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
});
