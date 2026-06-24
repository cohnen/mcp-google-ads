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
  console.log("Logged in");
  
  // Go to customizer
  await page.goto('https://ai.withjai.com/wp-admin/customize.php?theme=blocksy');
  await page.waitForTimeout(4000);
  
  // Find all relevant background/site-color settings
  const bgSettings = await page.evaluate(async () => {
    const api = wp.customize;
    const ids = [];
    if (api) {
      api.each((value, key) => {
        try {
          const v = value.get();
          ids.push(value.id);
        } catch(e) {}
      });
    }
    // Find background, site, header related
    const relevant = ids.filter(id => 
      id.includes('background') || id.includes('site') || 
      id.includes('header') || id.includes('footer') ||
      id.includes('font') || id.includes('typography') ||
      id.includes('heading') || id.includes('link') ||
      id === 'colorPalette'
    );
    return relevant;
  });
  console.log("Background/site settings:", bgSettings.join(', '));
  
  // DARK MODE PALETTE from the design brief
  // Palette entries: color1=primary accent, color2=hover accent, color3=text, color4=headings, color5=border/muted, color6=bg, color7=surface, color8=surface alt
  const success = await page.evaluate(async () => {
    const api = wp.customize;
    if (!api) return { error: 'no api' };
    
    try {
      // 1. Color Palette - the core branding
      const paletteSetting = api('colorPalette');
      if (paletteSetting) {
        paletteSetting.set({
          color1: { color: '#6C5CE7' },   // Primary accent - electric violet
          color2: { color: '#00D2FF' },    // Secondary accent / hover - cyan
          color3: { color: '#A0A0B0' },    // Text muted - gray lavender
          color4: { color: '#FFFFFF' },     // Headings - white
          color5: { color: '#1A1A2E' },    // Border / subtle - deep navy
          color6: { color: '#0F0F0F' },    // Background - near black
          color7: { color: '#FAFBFC' },    // Light gray (for contrast elements)
          color8: { color: '#16213E' }     // Surface alt - dark blue
        });
        console.log('colorPalette set');
      }
      
      // 2. Font family to Inter (need to find the right setting ID)
      const fontSetting = api('font');
      if (fontSetting) {
        fontSetting.set({
          family: 'Inter',
          variation: 'Default',
          size: 'CT_CSS_SKIP_RULE',
          'line-height': 'CT_CSS_SKIP_RULE',
          'letter-spacing': 'CT_CSS_SKIP_RULE'
        });
        console.log('font set');
      }
      
      // 3. Set background colors
      const bgSetting = api('background_color');
      if (bgSetting) {
        bgSetting.set('#0F0F0F');
        console.log('background_color set');
      }
      
      // 4. Set heading font
      const headingFontSetting = api('headingFont');
      if (headingFontSetting) {
        headingFontSetting.set({
          family: 'Inter',
          variation: 'n7'
        });
        console.log('headingFont set');
      }
      
      // 5. Button colors
      const btnBgSetting = api('buttonColor');
      if (btnBgSetting) {
        btnBgSetting.set({
          "default": { "color": "#6C5CE7" },
          "hover": { "color": "#00D2FF" }
        });
        console.log('buttonColor set');
      }
      
      // 6. Link colors
      const linkSetting = api('linkColor');
      if (linkSetting) {
        linkSetting.set({
          "default": { "color": "#6C5CE7" },
          "hover": { "color": "#00D2FF" }
        });
        console.log('linkColor set');
      }
      
      // 7. Font color (body text)
      const fontColorSetting = api('fontColor');
      if (fontColorSetting) {
        fontColorSetting.set({
          "default": { "color": "#A0A0B0" }
        });
        console.log('fontColor set');
      }
      
      // 8. Heading color
      const headingColorSetting = api('headingColor');
      if (headingColorSetting) {
        headingColorSetting.set({
          "default": { "color": "#FFFFFF" }
        });
        console.log('headingColor set');
      }
      
      // 9. Border color
      const borderSetting = api('border_color');
      if (borderSetting) {
        borderSetting.set({
          "default": { "color": "#1A1A2E" }
        });
        console.log('border_color set');
      }
      
      return { success: true };
    } catch(e) {
      return { error: e.toString() };
    }
  });
  
  console.log("Settings result:", JSON.stringify(success));
  
  // Now save all changes via the customizer
  console.log("Saving via customizer...");
  const saveResult = await page.evaluate(async () => {
    try {
      const api = wp.customize;
      if (!api) return { error: 'no api' };
      
      // Trigger save
      return await new Promise((resolve) => {
        try {
          // Get the previewer and call save
          const request = wp.ajax.post('customize_save', {
            wp_customize: 'on',
            nonce: api.settings.nonce?.save || '',
            customize_changeset_uuid: api.settings.changeset?.uuid || '',
            customize_theme: 'blocksy',
            customized: api.settings.changeset?.data || JSON.stringify({})
          });
          
          request.done((data) => resolve({ success: true, data: JSON.stringify(data).slice(0, 200) }));
          request.fail((err) => resolve({ error: 'Ajax post failed: ' + JSON.stringify(err) }));
        } catch(e) {
          resolve({ error: 'Save call failed: ' + e.toString() });
        }
      });
    } catch(e) {
      return { error: e.toString() };
    }
  });
  
  console.log("Save result:", JSON.stringify(saveResult));
  
  // Alternative: directly POST to save endpoint
  await page.evaluate(async () => {
    const nonce = wp.customize?.settings?.nonce?.save;
    if (!nonce) { console.log('no save nonce'); return; }
    
    const resp = await fetch('/wp-admin/admin-ajax.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'action=customize_save&wp_customize=on&nonce=' + nonce + '&customize_theme=blocksy'
    });
    console.log('customize_save status:', resp.status);
  });
  
  await page.waitForTimeout(2000);
  await browser.close();
})();
