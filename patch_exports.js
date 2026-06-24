const fs = require('fs');
const file = '/Users/Shared/clawd/newsletter/.opencode/plugin/memory-system/dist/index.js';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/export\s+\{[^}]+\};?/g, 'export { memorySystemPlugin as default };');
fs.writeFileSync(file, content);
