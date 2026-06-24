const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--disable-http2', '--disable-features=Http2StreamPriority'] 
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
    extraHTTPHeaders: {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Accept-Encoding': 'gzip, deflate, br',
      'DNT': '1',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1'
    }
  });
  const page = await context.newPage();
  
  try {
    await page.goto('https://www.dhl.com/mx-es/home/tracking/tracking-ecommerce.html?submit=1&trackingNumber=5063463904', { 
      waitUntil: 'domcontentloaded', 
      timeout: 15000 
    });
    
    const title = await page.title();
    const text = await page.locator('body').innerText();
    
    console.log('✅ SUCCESS');
    console.log('Title:', title);
    console.log('Body text (first 2500 chars):', text.substring(0, 2500));
  } catch (err) {
    console.log('❌ ERROR:', err.message);
    if (err.message.includes('HTTP2')) {
      console.log('DHL is specifically blocking headless Chrome with HTTP/2 fingerprinting');
    }
  }
  
  await browser.close();
})();
