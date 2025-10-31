import { chromium } from 'playwright';

(async () => {
  console.log('🔍 Getting Actual Resource URLs from Sidebar\n');
  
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
    // Login
    console.log('1. Logging in...');
    await page.goto('https://admin.mapservices.in/admin/login', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    await page.fill('input[type="email"]', 'admin@mapservices.in');
    await page.fill('input[type="password"]', 'Admin@123');
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await page.waitForTimeout(2000);
    
    console.log('✅ Logged in\n');

    // Get all navigation links
    console.log('2. Extracting sidebar navigation links...\n');
    
    const links = await page.evaluate(() => {
      const navLinks = [];
      document.querySelectorAll('.fi-sidebar a[href], nav a[href], aside a[href]').forEach(link => {
        const text = link.textContent.trim();
        const href = link.getAttribute('href');
        if (text && href && href.includes('/admin')) {
          navLinks.push({ text, href });
        }
      });
      return navLinks;
    });
    
    console.log('Found Links:');
    console.log('='.repeat(80));
    links.forEach((link, i) => {
      console.log(`${i + 1}. ${link.text}`);
      console.log(`   → ${link.href}`);
      console.log('');
    });
    console.log('='.repeat(80));
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }

  await browser.close();
})();


