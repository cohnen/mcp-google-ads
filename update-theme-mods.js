const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  console.log("Navigating to login...");
  await page.goto('https://ai.withjai.com/wp-login.php');
  
  await page.fill('#user_login', 'clawver');
  await page.fill('#user_pass', 'bZ98XaNYks6W');
  
  await Promise.all([
    page.waitForNavigation(),
    page.click('#wp-submit')
  ]);
  
  console.log("Logged in. URL:", page.url());
  
  // Navigate to dashboard to get the nonce
  await page.goto('https://ai.withjai.com/wp-admin/');
  
  const result = await page.evaluate(async () => {
    try {
      // Get the REST nonce
      const nonce = window.wpApiSettings ? window.wpApiSettings.nonce : null;
      if (!nonce) return { success: false, error: 'No nonce found' };
      
      // Blocksy color palette settings
      // We will set global color palette to match our design brief
      const palette = [
        { id: 'color1', color: '#6C5CE7' }, // Primary: electric violet
        { id: 'color2', color: '#00D2FF' }, // Accent: cyan
        { id: 'color3', color: '#16213E' }, // Surface alt
        { id: 'color4', color: '#1A1A2E' }, // Surface
        { id: 'color5', color: '#0F0F0F' }, // Background: near-black
        { id: 'color6', color: '#FFFFFF' }, // Text primary
        { id: 'color7', color: '#A0A0B0' }, // Text muted
        { id: 'color8', color: '#00E676' }  // Success
      ];
      
      const themeMods = {
        'color_palette': palette,
        'global_palette': palette,
        'font_family': 'Inter',
        'heading_font_family': 'Inter',
        'background_pattern': 'none'
      };
      
      const response = await fetch('/wp-json/wp/v2/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': nonce
        },
        body: JSON.stringify({
           // We'll see if we can update theme mods directly... this might not work via standard settings
           // A better approach is to use the WP admin-ajax.php to update options if needed,
           // but we can try to find blocksy specific endpoints
        })
      });
      
      return { success: true, url: response.url };
    } catch (e) {
      return { success: false, error: e.toString() };
    }
  });
  
  console.log("Result:", result);
  
  await browser.close();
})();
