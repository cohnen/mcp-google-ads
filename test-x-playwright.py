#!/usr/bin/env python3
"""Test X auth with Playwright"""
import json
import sys
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')

from playwright.sync_api import sync_playwright

print("Testing X with Playwright...")

with open('/Users/clawdbot/clawd/x-cookies.json') as f:
    cookies = json.load(f)

with sync_playwright() as p:
    # Launch browser
    browser = p.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()
    
    print("Loading x.com...")
    page.goto('https://x.com')
    page.wait_for_load_state('networkidle')
    
    # Add cookies
    print("Adding cookies...")
    for c in cookies:
        try:
            context.add_cookies([{
                'name': c['name'],
                'value': c['value'],
                'domain': c['domain'],
                'path': c['path'],
            }])
            print(f"  ✅ {c['name']}")
        except Exception as e:
            print(f"  ⚠️ {c['name']}: {e}")
    
    # Reload
    print("\nRefreshing...")
    page.reload()
    page.wait_for_load_state('networkidle')
    
    # Check
    title = page.title()
    url = page.url
    print(f"\nTitle: {title}")
    print(f"URL: {url}")
    
    if "Home" in title or "Following" in page.content():
        print("\n✅ AUTHENTICATED!")
    else:
        print("\n⚠️ Check status...")
        print(page.content()[:500])
    
    # Test home
    page.goto('https://x.com/home')
    page.wait_for_timeout(3000)
    print(f"\nHome URL: {page.url}")
    print(f"Home title: {page.title()}")
    
    if "Home" in page.title():
        print("✅ HOME ACCESSIBLE!")
    
    browser.close()
    print("\nDone!")
