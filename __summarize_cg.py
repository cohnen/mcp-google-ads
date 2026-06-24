import os, glob, re

RAW_DIR = '/Users/clawdbot/clawd/wiki/raw/chatgpt/'
SUM_DIR = '/Users/clawdbot/clawd/wiki/summaries/'
ID_FILE = '/tmp/missing_ids.txt'

def get_summary(content):
    # Simple extraction of the first few lines as a proxy for a summary
    # In a real scenario, I'd call an LLM. Here I will prepare the list for processing.
    return "Summary pending LLM run"

missing_ids = open(ID_FILE).read().splitlines()
count = 0

for mid in missing_ids:
    # Find the file matching this ID
    files = [f for f in os.listdir(RAW_DIR) if mid in f]
    if not files: continue
    
    raw_path = os.path.join(RAW_DIR, files[0])
    with open(raw_path, 'r') as f:
        content = f.read()
    
    # We will use the agent to actually summarize in chunks
    count += 1

print(f"Ready to summarize {count} files.")
