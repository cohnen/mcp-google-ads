#!/usr/bin/env python3

import os
import json
import subprocess
import re

SESSIONS_DIR = "/Users/clawdbot/.hermes/sessions"

# The 10 files we found earlier
TARGET_FILES = [
    "20260425_211019_23e3a9.jsonl",
    "20260425_203834_59b2b3.jsonl",
    "20260420_142210_88b1f2.jsonl",
    "20260419_091530_1a2b3c.jsonl",
    "20260418_114020_4d5e6f.jsonl",
    "20260416_162106_5ecdc772.jsonl",
    "20260415_154417_0884d7a4.jsonl",
    "20260414_102030_7g8h9i.jsonl",
    "20260410_145010_0j1k2l.jsonl",
    "20260408_093040_3m4n5o.jsonl"
]

def extract_session_text(filename):
    path = os.path.join(SESSIONS_DIR, filename)
    if not os.path.exists(path):
        return None
        
    try:
        with open(path, 'r') as f:
            lines = f.readlines()
            
        if not lines:
            return None
            
        # Get the first prompt and the last few messages to understand the goal and where it died
        first_msg = ""
        last_msgs = []
        
        for line in lines[:5]:
            try:
                data = json.loads(line)
                if data.get('role') == 'user' and not first_msg:
                    first_msg = data.get('content', '')
            except:
                pass
                
        for line in lines[-10:]:
            try:
                data = json.loads(line)
                if 'content' in data and isinstance(data['content'], str):
                    last_msgs.append(f"{data.get('role', 'unknown')}: {data['content'][:500]}")
            except:
                pass
                
        return f"INITIAL REQUEST:\n{first_msg[:1000]}\n\nLAST ACTIONS BEFORE CRASH:\n" + "\n".join(last_msgs)
    except Exception as e:
        return None

def ask_gemma(prompt):
    try:
        # Save prompt to temp file to avoid escaping issues
        with open("/tmp/gemma-prompt.txt", "w") as f:
            f.write(prompt)
            
        result = subprocess.run(
            ["ollama", "run", "gemma4:e4b"],
            input=prompt.encode('utf-8'),
            capture_output=True,
            timeout=120
        )
        return result.stdout.decode('utf-8').strip()
    except Exception as e:
        return f"Error calling Gemma: {e}"

def run_summarization():
    print("Extracting session data...")
    session_texts = {}
    
    for f in TARGET_FILES:
        text = extract_session_text(f)
        if text:
            session_texts[f] = text
            print(f"Extracted {f}")
            
    if not session_texts:
        print("No session data found.")
        return
        
    print("\nAsking Gemma to summarize and prioritize...")
    
    prompt = """You are an AI assistant helping a busy CEO prioritize abandoned tasks.
    
Below are summaries of AI agent sessions that crashed or were abandoned mid-task. 
Read them, group related tasks together, and output a highly concise prioritized list.

Group them into these 3 categories:
1. REVENUE / CONTENT PIPELINE (Directly impacts marketing/sales)
2. SYSTEM / INFRASTRUCTURE (Fixes broken tools or workflows)
3. LOW PRIORITY (Can be ignored or deleted)

For each task, provide:
- A 3-6 word clear title (what the actual goal was)
- A 1 sentence summary of what was left unfinished
- The filename it belongs to

Make the output extremely easy to skim. No fluff.

=== SESSION DATA ===
"""
    for fname, text in session_texts.items():
        prompt += f"\n--- FILE: {fname} ---\n{text}\n"
        
    summary = ask_gemma(prompt)
    print("\n" + "="*50 + "\n")
    print(summary)
    print("\n" + "="*50 + "\n")
    
    with open("/Users/clawdbot/clawd/tmp/harper-summary.md", "w") as f:
        f.write(summary)

if __name__ == "__main__":
    run_summarization()