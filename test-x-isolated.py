#!/usr/bin/env python3
"""Test X with isolated Chrome profile"""
import sys, json, time, os
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')
import undetected_chromedriver as uc

print("Testing X auth with isolated profile...")

# Create temp user data dir
user_data_dir = '/Users/clawdbot/clawd/chrome-profile-x'
os.makedirs(user_data_dir, exist_ok=True)

with open('/Users/clawdbot/clawd/x-cookies.json') as f:
    cookies = json.load(f)

options = uc.ChromeOptions()
options.add_argument('--no-sandbox')
options.add_argument(f'--user-data-dir={user_data_dir}')
options.add_argument('--new-window')

driver = uc.Chrome(options=options, version_main=144)

try:
    driver.get('https://x.com')
    time.sleep(3)
    
    print("Adding cookies...")
    for c in cookies:
        try:
            driver.add_cookie({
                'name': c['name'], 'value': c['value'],
                'domain': c['domain'].lstrip('.'), 'path': c['path']
            })
        except:
            pass
    
    driver.refresh()
    time.sleep(4)
    
    print(f"\nTitle: {driver.title}")
    print(f"URL: {driver.current_url}")
    
    if "Home" in driver.title:
        print("✅ AUTHENTICATED!")
    else:
        print("⚠️ Check manually")
        print(driver.find_element("tag name", "body").text[:500])

except Exception as e:
    print(f"Error: {e}")
finally:
    driver.quit()
    print("Done")
