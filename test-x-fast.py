#!/usr/bin/env python3
"""Fast X auth test with cookies"""
import sys, json, time
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')
import undetected_chromedriver as uc

print("Testing X authentication...")

# Load cookies
with open('/Users/clawdbot/clawd/x-cookies.json') as f:
    cookies = json.load(f)

options = uc.ChromeOptions()
options.add_argument('--no-sandbox')
options.add_argument('--headless=new')  # Headless for speed

driver = uc.Chrome(options=options, version_main=144)

try:
    # Go to X
    driver.get('https://x.com')
    time.sleep(2)
    
    # Add auth cookies
    for c in cookies:
        try:
            driver.add_cookie({
                'name': c['name'], 'value': c['value'],
                'domain': c['domain'].lstrip('.'), 'path': c['path']
            })
        except:
            pass
    
    # Refresh with cookies
    driver.refresh()
    time.sleep(3)
    
    # Check auth
    title = driver.title
    url = driver.current_url
    print(f"Title: {title}")
    print(f"URL: {url}")
    
    # Check for auth indicators
    if "Home" in title or url.endswith('/home'):
        print("\n✅ AUTHENTICATED — Home feed accessible")
    elif "X" in title:
        print("\n⚠️ Partial — X loaded but may need verification")
    else:
        print("\n❌ Not authenticated — login page or error")
    
    # Test tweet access
    driver.get('https://x.com/home')
    time.sleep(2)
    print(f"Home check: {driver.title}")
    
except Exception as e:
    print(f"Error: {e}")
finally:
    driver.quit()
    print("\nDone.")
