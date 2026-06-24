/**
 * Auto Memory Context Hook
 * 
 * Runs before every agent turn to inject relevant memory context.
 * - Searches qmd for relevant context based on user's message
 * - Loads recent session transcript
 * - Prepends context to agent prompt
 * 
 * Trigger: before_agent_start (every agent turn)
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const HOOK_NAME = 'auto-memory-context';

/**
 * Execute a command and return output
 */
function execAsync(cmd, args) {
    return new Promise((resolve, reject) => {
        const proc = spawn(cmd, args, { shell: true });
        let stdout = '';
        let stderr = '';
        proc.stdout.on('data', d => stdout += d);
        proc.stderr.on('data', d => stderr += d);
        proc.on('close', code => {
            if (code === 0) resolve(stdout);
            else reject(new Error(stderr || `Exit ${code}`));
        });
        proc.on('error', reject);
    });
}

/**
 * Get recent session messages for context
 */
async function getRecentMessages(sessionKey, maxMessages = 5) {
    try {
        const stateDir = path.join(os.homedir(), '.openclaw', 'state');
        const sessionFile = path.join(stateDir, 'sessions', `${sessionKey}.jsonl`);
        
        if (!fs.existsSync(sessionFile)) return null;
        
        const content = fs.readFileSync(sessionFile, 'utf-8');
        if (!content.trim()) return null;
        
        const lines = content.trim().split('\n');
        const messages = [];
        
        for (const line of lines.slice(-maxMessages * 2)) {
            try {
                const entry = JSON.parse(line);
                if (entry.type === 'message' && entry.message) {
                    const msg = entry.message;
                    if (msg.role === 'user' || msg.role === 'assistant') {
                        const text = Array.isArray(msg.content) 
                            ? msg.content.find(c => c.type === 'text')?.text 
                            : msg.content;
                        if (text && typeof text === 'string') {
                            messages.push({ role: msg.role, text: text.substring(0, 500) });
                        }
                    }
                }
            } catch {}
        }
        
        return messages.slice(-maxMessages);
    } catch (err) {
        return null;
    }
}

/**
 * Search qmd for relevant context
 */
async function searchQmd(query, collection, maxResults = 3) {
    try {
        const result = await execAsync('qmd', ['query', query, '-c', collection, '-l', String(maxResults)]);
        return result.substring(0, 2000);
    } catch {
        return null;
    }
}

/**
 * Get qmd collections for an agent
 */
async function getAgentCollections(agentId) {
    const allCollections = ['main', 'clawd-main'];
    const agentCollections = [
        agentId,
        agentId.replace(/-/g, ''),
        agentId.replace(/-/g, '_')
    ];
    
    try {
        const status = await execAsync('qmd status');
        for (const coll of agentCollections) {
            if (status.includes(coll)) {
                allCollections.push(coll);
            }
        }
    } catch {}
    
    return allCollections;
}

/**
 * Main hook handler
 */
async function autoMemoryContextHook(params) {
    const { messages, agentId, sessionKey, workspaceDir } = params;
    
    // Get the latest user message for search
    const userMessages = messages.filter(m => m.role === 'user');
    const lastUserMessage = userMessages[userMessages.length - 1]?.content;
    
    if (!lastUserMessage || lastUserMessage.length < 3) {
        return {};
    }
    
    // Skip for heartbeat/CRON messages
    if (lastUserMessage.includes('HEARTBEAT') || lastUserMessage.includes('CRON')) {
        return {};
    }
    
    try {
        const contextParts = [];
        
        // 1. Get recent session context
        const recentMessages = await getRecentMessages(sessionKey, 3);
        if (recentMessages && recentMessages.length > 0) {
            const recentText = recentMessages
                .map(m => `${m.role}: ${m.text.substring(0, 200)}`)
                .join('\n');
            contextParts.push(`## Recent Conversation\n${recentText}`);
        }
        
        // 2. Search qmd for relevant memory
        const searchTerms = lastUserMessage
            .replace(/[^a-zA-Z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(w => w.length > 3)
            .slice(0, 5)
            .join(' ');
        
        if (searchTerms.length > 5) {
            const collections = await getAgentCollections(agentId);
            
            for (const coll of collections.slice(0, 2)) {
                try {
                    const qmdResults = await execAsync('qmd', [
                        'query', searchTerms, 
                        '-c', coll, 
                        '-l', '2'
                    ]);
                    if (qmdResults && qmdResults.length > 50) {
                        contextParts.push(`## Memory (${coll})\n${qmdResults.substring(0, 1500)}`);
                        break;
                    }
                } catch {}
            }
        }
        
        // 3. Check workspace memory files directly
        if (workspaceDir) {
            const memoryDir = path.join(workspaceDir, 'memory');
            const today = new Date().toISOString().split('T')[0];
            const todayFile = path.join(memoryDir, `${today}.md`);
            
            if (fs.existsSync(todayFile)) {
                const todayContent = fs.readFileSync(todayFile, 'utf-8');
                if (todayContent.length > 100) {
                    contextParts.push(`## Today's Notes\n${todayContent.substring(0, 800)}`);
                }
            }
        }
        
        if (contextParts.length > 0) {
            const prependContext = `\n${contextParts.join('\n\n')}\n`;
            
            console.log(`[${HOOK_NAME}] Injecting ${prependContext.length} chars of context for agent ${agentId}`);
            
            return { prependContext };
        }
        
    } catch (err) {
        console.error(`[${HOOK_NAME}] Error:`, err.message);
    }
    
    return {};
}

// Export for CommonJS
module.exports = autoMemoryContextHook;
module.exports.default = autoMemoryContextHook;
module.exports.name = HOOK_NAME;
module.exports.description = 'Auto-injects relevant memory context before each agent turn';
module.exports.events = ['before_agent_start'];
