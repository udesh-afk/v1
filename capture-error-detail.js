import { chromium } from 'playwright';
import fs from 'fs';

(async () => {
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    await page.goto('https://admin.mapservices.in/admin/login', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    await page.fill('input[type="email"]', 'admin@mapservices.in');
    await page.fill('input[type="password"]', 'Admin@123');
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    
    console.log('Testing Students page with debug enabled...\n');
    await page.goto('https://admin.mapservices.in/admin/students', { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(2000);
    
    const content = await page.content();
    
    // Extract error message
    const errorMatch = content.match(/<div class="exception-message[^>]*>([^<]+)<\/div>/) || 
                      content.match(/<h1[^>]*>([^<]+Exception[^<]*)<\/h1>/) ||
                      content.match(/class="error[^"]*"[^>]*>([^<]+)</);
    
    if (errorMatch) {
      console.log('Error Found:');
      console.log(errorMatch[1]);
      console.log('');
    }
    
    // Save full error page
    fs.writeFileSync('error-students-debug.html', content);
    console.log('Full error saved to: error-students-debug.html');
    await page.screenshot({ path: 'screenshots/students-error-debug.png', fullPage: true });
    console.log('Screenshot saved to: screenshots/students-error-debug.png');
    
  } catch (error) {
    console.error('Error:', error.message);
  }

  await browser.close();
})();

