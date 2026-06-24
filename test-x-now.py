#!/usr/bin/env python3
"""Test X auth now with cookies"""
import sys, json, time
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')
import undetected_chromedriver as uc

print("🚀 Testing X authentication NOW...")

with open('/Users/clawdbot/clawd/x-cookies.json') as f:
    cookies = json.load(f)

options = uc.ChromeOptions()
options.add_argument('--no-sandbox')
options.add_argument('--disable-dev-shm-usage')

driver = uc.Chrome(options=options, version_main=144)

try:
    print("Loading x.com...")
    driver.get('https://x.com')
    time.sleep(3)
    
    print("Adding cookies...")
    for c in cookies:
        try:
            driver.add_cookie({
                'name': c['name'], 'value': c['value'],
                'domain': c['domain'].lstrip('.'), 'path': c['path'],
                'secure': c['secure'], 'httpOnly': c.get('httpOnly', False)
            })
            print(f"  ✅ {c['name']}")
        except Exception as e:
            print(f"  ⚠️ {c['name']}: {e}")
    
    print("\nRefreshing with cookies...")
    driver.refresh()
    time.sleep(5)
    
    print(f"\n{'='*50}")
    print(f"Title: {driver.title}")
    print(f"URL: {driver.current_url}")
    
    # Check if authenticated
    page_text = driver.find_element("tag name", "body").text[:1000]
    
    if "Home" in driver.title or "Following" in page_text:
        print("\n✅ AUTHENTICATED!")
        print("Home feed accessible")
    elif "Log in" in page_text or "Sign up" in page_text:
        print("\n❌ Not authenticated — login page shown")
    else:
        print("\n⚠️ Check page content manually")
        print(f"Page preview: {page_text[:300]}...")
    
    # Try home
    print("\nTesting /home...")
    driver.get('https://x.com/home')
    time.sleep(3)
    print(f"Home title: {driver.title}")
    
    if "Home" in driver.title:
        print("✅ HOME ACCESSIBLE!")
    else:
        print(f"Current: {driver.current_url}")
    
    print(f"\n{'='*50}")
    print("✅ TEST COMPLETE")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
finally:
    driver.quit()
    print("Done!")
