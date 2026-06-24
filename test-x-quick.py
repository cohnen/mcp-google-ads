#!/usr/bin/env python3
"""Quick X auth test"""
import sys
import json
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')

import undetected_chromedriver as uc

print("🚀 Loading X with cookies...")

with open('/Users/clawdbot/clawd/x-cookies.json', 'r') as f:
    cookies = json.load(f)

options = uc.ChromeOptions()
options.add_argument('--no-sandbox')

driver = uc.Chrome(options=options, version_main=144)

try:
    driver.get('https://x.com')
    
    # Add cookies
    for cookie in cookies:
        try:
            driver.add_cookie({
                'name': cookie['name'],
                'value': cookie['value'],
                'domain': cookie['domain'].lstrip('.'),
                'path': cookie['path']
            })
        except:
            pass
    
    driver.refresh()
    
    print(f"✅ Page title: {driver.title}")
    print(f"✅ URL: {driver.current_url}")
    
    # Check if authenticated
    if "Home" in driver.title or "Following" in driver.title or driver.current_url == "https://x.com/home":
        print("🎉 AUTHENTICATED!")
    else:
        print("ℹ️ Page loaded — checking auth status in page content...")
        text = driver.find_element("tag name", "body").text[:500]
        print(f"Preview: {text}")
    
except Exception as e:
    print(f"Error: {e}")
finally:
    driver.quit()
    print("Done!")
