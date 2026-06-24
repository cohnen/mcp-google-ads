#!/usr/bin/env python3
"""Test X auth with Firefox (no Chrome conflict)"""
import json
from playwright.sync_api import sync_playwright

print("🦊 Testing X with Firefox...")

with open('/Users/clawdbot/clawd/x-cookies.json') as f:
    cookies = json.load(f)

with sync_playwright() as p:
    browser = p.firefox.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()
    
    print("Loading x.com...")
    page.goto('https://x.com', wait_until='networkidle')
    print(f"Page loaded: {page.title()}")
    
    print("Adding cookies...")
    for c in cookies:
        try:
            context.add_cookies([{
                'name': c['name'], 'value': c['value'],
                'domain': c['domain'], 'path': c['path']
            }])
            print(f"  ✅ {c['name']}")
        except Exception as e:
            print(f"  ⚠️ {c['name']}: {e}")
    
    print("\nRefreshing...")
    page.reload(wait_until='networkidle')
    
    print(f"\n{'='*50}")
    print(f"Title: {page.title()}")
    print(f"URL: {page.url}")
    
    # Check auth
    content = page.content()
    if "Home" in page.title() or "home" in page.url:
        print("\n✅ AUTHENTICATED!")
    else:
        print("\n⚠️ Status unclear — checking content...")
        # Look for specific elements
        try:
            body_text = page.inner_text('body')[:500]
            print(f"Body preview:\n{body_text}")
        except:
            pass
    
    # Test home
    print("\nTesting /home...")
    page.goto('https://x.com/home', wait_until='domcontentloaded')
    print(f"Home: {page.title()} | {page.url}")
    
    if "Home" in page.title():
        print("✅ HOME ACCESSIBLE!")
    
    print(f"\n{'='*50}")
    print("Done!")
    browser.close()
