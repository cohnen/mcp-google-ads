#!/usr/bin/env python3
"""Test undetected-chromedriver against DHL tracking"""
import sys
sys.path.insert(0, '/Users/clawdbot/clawd/venv-undetected/lib/python3.13/site-packages')

import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

print("🚀 Launching undetected Chrome...")

# Configure Chrome options
options = uc.ChromeOptions()
options.add_argument('--no-sandbox')
options.add_argument('--disable-dev-shm-usage')

# Launch undetected Chrome with specific version
driver = uc.Chrome(options=options, version_main=144)

try:
    print("🌐 Navigating to DHL tracking...")
    driver.get('https://www.dhl.com/track?trackingNumber=5063463904')
    
    # Wait for page to load
    wait = WebDriverWait(driver, 15)
    
    # Check if we got blocked
    print("⏳ Waiting for content...")
    wait.until(EC.presence_of_element_located((By.TAG_NAME, "body")))
    
    # Get page info
    title = driver.title
    print(f"\n✅ SUCCESS!")
    print(f"Title: {title}")
    
    # Check for tracking results
    page_text = driver.find_element(By.TAG_NAME, "body").text
    
    if "5063463904" in page_text or "tracking" in page_text.lower():
        print("🎉 TRACKING PAGE LOADED!")
        # Get first 1000 chars
        preview = page_text[:1000]
        print(f"\nPreview:\n{preview}")
    elif "blocked" in page_text.lower():
        print("❌ BLOCKED — but page loaded")
    else:
        print("📄 Page content (first 500 chars):")
        print(page_text[:500])
    
except Exception as e:
    print(f"❌ ERROR: {e}")
    
finally:
    print("\n🛑 Closing browser...")
    driver.quit()
    print("Done!")
