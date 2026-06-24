#!/usr/bin/env python3

import os
import json
import datetime
import re

SESSIONS_DIR = "/Users/clawdbot/.hermes/sessions"
PRIORITY_BOARD = "/Users/clawdbot/clawd/memory/priority-board.md"

TRUNCATION_SIGNALS = [
    r"next\s+(step|thing|action|i['']ll|let me|we need)",
    r"let me (try|check|run|do|fix|continue)",
    r"i['']ll (now|then|also|go ahead|proceed)",
    r"still (need to|have to|working on)",
    r"blocked|stuck|timed?\s*out|failed",
    r"TODO|FIXME|HACK",
    r"didn['']t (finish|complete|get to)",
    r"was (about to|going to|planning to)",
    r"continue (with|from|on|this)",
    r"remaining|left to do|still pending"
]

def analyze_hermes_session(path, days_back=30):
    mtime = os.path.getmtime(path)
    if (datetime.datetime.now() - datetime.datetime.fromtimestamp(mtime)).days > days_back:
        return None
        
    try:
        with open(path, 'r') as f:
            lines = f.readlines()
            
        if not lines:
            return None
            
        last_msgs = []
        for line in lines[-5:]:
            try:
                data = json.loads(line)
                if 'content' in data and isinstance(data['content'], str):
                    last_msgs.append(data['content'])
                elif 'text' in data and isinstance(data['text'], str):
                    last_msgs.append(data['text'])
            except:
                pass
                
        tail_text = "\n".join(last_msgs).lower()
        
        truncated_signals = []
        for pattern in TRUNCATION_SIGNALS:
            matches = re.finditer(pattern, tail_text, re.IGNORECASE)
            for m in matches:
                truncated_signals.append(m.group(0))
                
        if truncated_signals:
            filename = os.path.basename(path)
            first_msg = ""
            for line in lines[:3]:
                try:
                    data = json.loads(line)
                    if data.get('role') == 'user':
                        first_msg = data.get('content', '')[:60].replace('\n', ' ')
                        break
                except:
                    pass
                    
            date_str = datetime.datetime.fromtimestamp(mtime).strftime('%Y-%m-%d %H:%M')
            
            return {
                "file": filename,
                "title": first_msg if first_msg else f"Hermes Session {filename}",
                "date": date_str,
                "signals": list(set(truncated_signals))[:3],
                "tail": "\n".join(last_msgs)[-150:].replace('\n', ' ') # Preview of last text
            }
            
    except Exception as e:
        pass
        
    return None

def run_audit():
    files = [f for f in os.listdir(SESSIONS_DIR) if f.endswith('.jsonl')]
    files.sort(reverse=True)
    
    orphans = []
    for f in files:
        result = analyze_hermes_session(os.path.join(SESSIONS_DIR, f))
        if result:
            orphans.append(result)

    print(f"Found {len(orphans)} Hermes orphans over 30 days.")
    
    # Filter for ones that look like Harper/Newsletter tasks
    harper_orphans = []
    harper_keywords = ['harper', 'newsletter', 'enchantents', 'article', 'post', 'blog', 'seo', 'content', 'playwriter', 'draft']
    
    for o in orphans:
        text_to_check = (o['title'] + " " + o.get('tail', '')).lower()
        if any(k in text_to_check for k in harper_keywords):
            harper_orphans.append(o)
            
    print(f"Filtered to {len(harper_orphans)} likely Harper sessions.")
    
    try:
        with open(PRIORITY_BOARD, 'r') as f:
            board = f.read()
            
        harper_section = "\n## Harper's Unfinished Sessions (Last 30 Days)\n\n"
        for o in harper_orphans:
            harper_section += f"- **{o['title']}** ({o['date']})\n"
            harper_section += f"  - File: `/Users/clawdbot/.hermes/sessions/{o['file']}`\n"
            harper_section += f"  - Last words: `...{o['tail']}`\n"
            harper_section += f"  - Recovered: [ ] / Resolved: [ ]\n\n"
            
        with open(PRIORITY_BOARD, 'w') as f:
            f.write(board + harper_section)
            
        print("Appended Harper's sessions to Priority Board.")
    except Exception as e:
        print(f"Failed to update board: {e}")

if __name__ == "__main__":
    run_audit()