import fs from 'node:fs';
const file = fs.readFileSync('/Users/Shared/nomadixgear/agents/sales-agent/.opencode/plugin/memory-system/dist/index.js', 'utf8');
const match = file.match(/paths\[0\]/);
console.log(match ? match[0] : "Not found in dist/index.js");
