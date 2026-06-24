// Mission Control - Frontend Logic

let currentAgent = null;
let currentFile = null;
let allAgents = [];

// Available models (will be loaded from config)
const availableModels = [
    'google/gemini-3.1-pro-preview',
    'google/gemini-2.5-flash',
    'google/gemini-2.5-flash-lite',
    'google/gemini-2.0-flash-lite',
    'google/gemini-1.5-flash',
    'anthropic/claude-sonnet-4-6',
    'anthropic/claude-sonnet-4-5',
    'anthropic/claude-opus-4-5-20250514',
    'opencodezen/big-pickle',
    'opencodezen/glm-5-free',
    'opencodezen/kimi-k2.5-free',
    'nvidia/moonshotai/kimi-k2.5',
    'zai/glm-4.7',
    'zai/glm-5-free',
    'moonshot/kimi-k2.5'
];

// Bootstrap files to manage
const bootstrapFiles = [
    { name: 'SOUL.md', type: 'Agent Identity', icon: '🎭' },
    { name: 'IDENTITY.md', type: 'Identity Card', icon: '🪪' },
    { name: 'USER.md', type: 'User Profile', icon: '👤' },
    { name: 'MEMORY.md', type: 'Memory Store', icon: '🧠' },
    { name: 'AGENTS.md', type: 'Agent Rules', icon: '🤖' },
    { name: 'TOOLS.md', type: 'Tool Reference', icon: '🔧' },
    { name: 'HEARTBEAT.md', type: 'Health Check', icon: '💓' },
    { name: 'BOOTSTRAP.md', type: 'Startup Config', icon: '🚀' }
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    loadAgents();
    setupSearch();
    setupModelDropdown();
});

// Tab navigation
function setupTabs() {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active from all tabs
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));

            // Add active to clicked tab
            tab.classList.add('active');
            document.getElementById(`${tab.dataset.tab}-panel`).classList.add('active');

            // Load content for specific tabs
            if (tab.dataset.tab === 'logs') {
                loadLogs();
            }
            if (tab.dataset.tab === 'tasks') {
                loadTasks();
            }
        });
    });
}

// Setup search
function setupSearch() {
    const searchBox = document.getElementById('agent-search');
    searchBox.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.agent-card');

        cards.forEach(card => {
            const name = card.querySelector('h3').textContent.toLowerCase();
            const id = card.querySelector('p').textContent.toLowerCase();
            const matches = name.includes(query) || id.includes(query);
            card.style.display = matches ? 'block' : 'none';
        });
    });
}

// Setup model dropdown
function setupModelDropdown() {
    const select = document.getElementById('config-model');
    select.innerHTML = '<option value="">Select a model...</option>';
    availableModels.forEach(model => {
        const option = document.createElement('option');
        option.value = model;
        option.textContent = model;
        select.appendChild(option);
    });
}

// Load all agents
async function loadAgents() {
    try {
        const response = await fetch('/api/agents');
        const data = await response.json();
        allAgents = data.agents;
        renderAgents(allAgents);
    } catch (error) {
        console.error('Error loading agents:', error);
        showNotification('Error loading agents', 'error');
    }
}

// Render agent cards
function renderAgents(agents) {
    const grid = document.getElementById('agent-grid');
    grid.innerHTML = '';

    if (agents.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">🤖</div>
                <h2>No agents found</h2>
                <p>Check your OpenClaw configuration</p>
            </div>
        `;
        return;
    }

    agents.forEach(agent => {
        const card = document.createElement('div');
        card.className = 'agent-card';
        card.dataset.agentId = agent.id;

        const emoji = agent.identity?.emoji || '🤖';
        const name = agent.name || agent.id;
        const theme = agent.identity?.theme || 'system';
        const workspace = agent.workspace || 'N/A';
        const primaryModel = agent.model?.primary?.split('/').pop() || 'N/A';
        const skillsCount = agent.skills?.length || 0;
        const toolsProfile = agent.tools?.profile || 'none';

        card.innerHTML = `
            <div class="agent-header">
                <span class="agent-emoji">${emoji}</span>
                <div class="agent-info">
                    <h3>${name}</h3>
                    <p>${agent.id}</p>
                </div>
            </div>
            <div class="agent-stats">
                <div class="stat">
                    <div class="stat-label">Workspace</div>
                    <div class="stat-value" title="${workspace}">${truncatePath(workspace, 25)}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Model</div>
                    <div class="stat-value">${primaryModel}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Theme</div>
                    <div class="stat-value">${theme}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Skills</div>
                    <div class="stat-value">${skillsCount}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Tools</div>
                    <div class="stat-value">${toolsProfile}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Status</div>
                    <div class="stat-value" style="color: #22c55e;">Active</div>
                </div>
            </div>
        `;

        card.addEventListener('click', () => selectAgent(agent));
        grid.appendChild(card);
    });
}

// Truncate long paths
function truncatePath(path, maxLength) {
    if (path === 'N/A') return path;
    if (path.length <= maxLength) return path;
    return '...' + path.slice(-maxLength);
}

// Select agent for editing
function selectAgent(agent) {
    currentAgent = agent;

    // Update selected state in UI
    document.querySelectorAll('.agent-card').forEach(card => {
        card.classList.remove('selected');
        if (card.dataset.agentId === agent.id) {
            card.classList.add('selected');
        }
    });

    // Show config panel
    document.getElementById('config-empty').style.display = 'none';
    document.getElementById('config-editor').style.display = 'block';

    // Populate config form
    document.getElementById('config-agent-name').textContent = `${agent.name || agent.id} Configuration`;
    document.getElementById('config-id').value = agent.id;
    document.getElementById('config-name').value = agent.name || '';
    document.getElementById('config-emoji').value = agent.identity?.emoji || '';
    document.getElementById('config-theme').value = agent.identity?.theme || 'business';
    document.getElementById('config-model').value = agent.model?.primary || '';
    document.getElementById('config-fallbacks').value = (agent.model?.fallbacks || []).join(', ');
    document.getElementById('config-workspace').value = agent.workspace || '';
    document.getElementById('config-tools-profile').value = agent.tools?.profile || 'full';
    document.getElementById('config-skills').value = (agent.skills || []).join(', ');

    // Update bootstrap panel
    updateBootstrapPanel(agent);

    // Switch to config tab
    switchTab('config');

    showNotification(`Selected ${agent.name || agent.id}`);
}

// Update bootstrap panel
function updateBootstrapPanel(agent) {
    document.getElementById('bootstrap-empty').style.display = 'none';
    document.getElementById('bootstrap-editor').style.display = 'block';
    document.getElementById('bootstrap-agent-name').textContent = `${agent.name || agent.id} Bootstrap Files`;

    // Render file tree
    const fileTree = document.getElementById('file-tree');
    fileTree.innerHTML = '';

    bootstrapFiles.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.file = file.name;

        fileItem.innerHTML = `
            <span class="file-icon">${file.icon}</span>
            <span class="file-name">${file.name}</span>
            <span class="file-type">${file.type}</span>
        `;

        fileItem.addEventListener('click', () => loadFile(agent, file.name));
        fileTree.appendChild(fileItem);
    });

    // Reset file editor
    resetFileEditor();
}

// Load file for editing
async function loadFile(agent, fileName) {
    try {
        const response = await fetch(`/api/file?agent=${agent.id}&file=${fileName}`);
        const data = await response.json();

        if (data.error) {
            document.getElementById('file-content').value = `File not found or cannot be read:\n${data.error}`;
            document.getElementById('save-file-btn').disabled = true;
            return;
        }

        currentFile = fileName;
        document.getElementById('current-file-name').textContent = fileName;
        document.getElementById('file-content').value = data.content || '';
        document.getElementById('file-content').readOnly = false;
        document.getElementById('save-file-btn').disabled = false;
        document.getElementById('file-status').textContent = `Workspace: ${agent.workspace}`;

        // Update active state
        document.querySelectorAll('.file-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.file === fileName) {
                item.classList.add('active');
            }
        });

    } catch (error) {
        console.error('Error loading file:', error);
        document.getElementById('file-content').value = `Error loading file:\n${error.message}`;
    }
}

// Save file
async function saveFile() {
    if (!currentAgent || !currentFile) return;

    const content = document.getElementById('file-content').value;

    try {
        const response = await fetch('/api/save-file', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                agent: currentAgent.id,
                file: currentFile,
                content: content
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification(`Saved ${currentFile} successfully`);
        } else {
            showNotification(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        console.error('Error saving file:', error);
        showNotification('Error saving file', 'error');
    }
}

// Close file
function closeFile() {
    resetFileEditor();
    document.querySelectorAll('.file-item').forEach(item => {
        item.classList.remove('active');
    });
}

// Reset file editor
function resetFileEditor() {
    currentFile = null;
    document.getElementById('current-file-name').textContent = 'No file selected';
    document.getElementById('file-content').value = '';
    document.getElementById('file-content').readOnly = true;
    document.getElementById('save-file-btn').disabled = true;
    document.getElementById('file-status').textContent = '';
}

// Save config changes
async function saveConfig() {
    if (!currentAgent) return;

    const config = {
        id: currentAgent.id,
        name: document.getElementById('config-name').value,
        emoji: document.getElementById('config-emoji').value,
        theme: document.getElementById('config-theme').value,
        model: document.getElementById('config-model').value,
        fallbacks: document.getElementById('config-fallbacks').value
            .split(',')
            .map(s => s.trim())
            .filter(s => s.length > 0),
        workspace: document.getElementById('config-workspace').value,
        toolsProfile: document.getElementById('config-tools-profile').value,
        skills: document.getElementById('config-skills').value
            .split(',')
            .map(s => s.trim())
            .filter(s => s.length > 0)
    };

    try {
        const response = await fetch('/api/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(config)
        });

        const data = await response.json();

        if (data.success) {
            showNotification(`Configuration saved for ${currentAgent.name || currentAgent.id}`);
            loadAgents(); // Reload to show changes
        } else {
            showNotification(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        console.error('Error saving config:', error);
        showNotification('Error saving configuration', 'error');
    }
}

// Reset config form
function resetConfig() {
    if (!currentAgent) return;
    selectAgent(currentAgent);
}

// Switch to specific tab
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => {
        if (t.dataset.tab === tabName) {
            t.click();
        }
    });
}

// Load logs
async function loadLogs() {
    try {
        const response = await fetch('/api/logs');
        const data = await response.json();
        document.getElementById('logs-content').value = data.logs || 'No logs available';
    } catch (error) {
        console.error('Error loading logs:', error);
        document.getElementById('logs-content').value = `Error loading logs:\n${error.message}`;
    }
}

// Refresh logs
function refreshLogs() {
    loadLogs();
}

// Clear logs
async function clearLogs() {
    if (!confirm('Are you sure you want to clear the logs?')) return;

    try {
        const response = await fetch('/api/logs', { method: 'DELETE' });
        const data = await response.json();

        if (data.success) {
            document.getElementById('logs-content').value = '';
            showNotification('Logs cleared');
        } else {
            showNotification(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        console.error('Error clearing logs:', error);
        showNotification('Error clearing logs', 'error');
    }
}

// Load Tasks for all agents
async function loadTasks() {
    const grid = document.getElementById('tasks-grid');
    grid.innerHTML = '<div class="loading"><div class="loading-spinner"></div>Loading tasks...</div>';

    try {
        const response = await fetch('/api/tasks');
        const data = await response.json();

        if (!data.agents || data.agents.length === 0) {
            grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">✅</div><p>No agents with task files found.</p></div>';
            return;
        }

        const agentsWithTasks = data.agents.filter(a => a.tasks.total > 0);
        if (agentsWithTasks.length === 0) {
            grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">✅</div><p>No active-tasks.md files found in any workspace.</p></div>';
            return;
        }

        grid.innerHTML = agentsWithTasks.map(agent => {
            const { tasks } = agent;
            const pct = tasks.total > 0 ? Math.round((tasks.completed / tasks.total) * 100) : 0;

            const doneHtml = tasks.done.slice(0, 5).map(t =>
                `<div class="task-item done"><span class="task-icon">✅</span><span>${escapeHtml(truncate(t, 60))}</span></div>`
            ).join('') + (tasks.done.length > 5 ? `<div class="task-item done"><span class="task-icon">✅</span><span>+${tasks.done.length - 5} more done</span></div>` : '');

            const inProgressHtml = tasks.inProgress.map(t =>
                `<div class="task-item in-progress"><span class="task-icon">🔄</span><span>${escapeHtml(truncate(t, 60))}</span></div>`
            ).join('');

            const blockedHtml = tasks.blocked.map(t =>
                `<div class="task-item blocked"><span class="task-icon">🔴</span><span>${escapeHtml(truncate(t, 60))}</span></div>`
            ).join('');

            return `
                <div class="task-card">
                    <div class="task-agent-header">
                        <span class="agent-emoji">${agent.emoji}</span>
                        <h3>${escapeHtml(agent.name)}</h3>
                        <span class="task-count">${tasks.completed}/${tasks.total}</span>
                    </div>
                    <div class="progress-bar-wrap">
                        <div class="progress-bar-fill" style="width:${pct}%"></div>
                    </div>
                    <div class="progress-label">${pct}% complete</div>
                    ${tasks.blocked.length > 0 ? `<div class="task-section"><div class="task-section-title">🔴 Blocked (${tasks.blocked.length})</div>${blockedHtml}</div>` : ''}
                    ${tasks.inProgress.length > 0 ? `<div class="task-section"><div class="task-section-title">🔄 In Progress (${tasks.inProgress.length})</div>${inProgressHtml}</div>` : ''}
                    ${tasks.done.length > 0 ? `<div class="task-section"><div class="task-section-title">✅ Done (${tasks.done.length})</div>${doneHtml}</div>` : ''}
                    ${tasks.total === 0 ? '<div class="no-tasks">No tasks tracked</div>' : ''}
                </div>`;
        }).join('');

    } catch (error) {
        console.error('Error loading tasks:', error);
        grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Failed to load tasks: ' + error.message + '</p></div>';
    }
}

function truncate(str, max) {
    return str.length > max ? str.slice(0, max) + '…' : str;
}

function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = 'notification ' + type;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}
