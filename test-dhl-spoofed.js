const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();
  
  try {
    await page.goto('https://www.dhl.com/track?trackingNumber=5063463904', { 
      waitUntil: 'networkidle', 
      timeout: 15000 
    });
    
    const title = await page.title();
    const text = await page.locator('body').innerText();
    
    console.log('✅ SUCCESS');
    console.log('Title:', title);
    console.log('Body text (first 2000 chars):', text.substring(0, 2000));
  } catch (err) {
    console.log('❌ ERROR:', err.message);
  }
  
  await browser.close();
})();
