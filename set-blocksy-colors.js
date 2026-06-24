const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Login
  await page.goto('https://ai.withjai.com/wp-login.php');
  await page.fill('#user_login', 'clawver');
  await page.fill('#user_pass', 'bZ98XaNYks6W');
  await Promise.all([page.waitForNavigation(), page.click('#wp-submit')]);
  console.log("Logged in:", page.url());
  
  // Go to customizer and enumerate settings
  await page.goto('https://ai.withjai.com/wp-admin/customize.php?theme=blocksy&autofocus[section]=custom_css');
  await page.waitForTimeout(3000);
  
  // Enumerate all customize settings to find color/typography IDs
  const settings = await page.evaluate(async () => {
    const api = wp.customize;
    const result = [];
    
    if (!api) return { error: 'no api' };
    
    api.each((value, key) => {
      try {
        result.push({
          id: value.id,
          type: value.type || value.constructor?.name,
          transport: value.transport,
          value: JSON.stringify(value.get()).slice(0, 100)
        });
      } catch(e) {}
    });
    
    return result;
  });
  
  // Filter for color/palette/font related settings
  const colorSettings = settings.filter(s => 
    s.id?.toLowerCase().includes('color') || 
    s.id?.toLowerCase().includes('palette') ||
    s.id?.toLowerCase().includes('font') ||
    s.id?.toLowerCase().includes('background') ||
    s.id?.toLowerCase().includes('typography')
  );
  console.log("Total settings:", settings.length);
  console.log("Color/font settings:", JSON.stringify(colorSettings.slice(0, 30), null, 2));
  
  // Also check all setting IDs - print first 50
  console.log("\nFirst 50 settings:");
  settings.slice(0, 50).forEach(s => console.log("  ", s.id, "=", s.value));
  
  await browser.close();
})();
