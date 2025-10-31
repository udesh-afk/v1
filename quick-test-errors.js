import { chromium } from 'playwright';

(async () => {
  console.log('🔍 Quick Test of Previously Failing Pages\n');
  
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

    // Test Students page
    console.log('2. Testing Students page...');
    const studentsResponse = await page.goto('https://admin.mapservices.in/admin/students', {
      waitUntil: 'networkidle',
      timeout: 20000
    });
    await page.waitForTimeout(2000);
    
    if (studentsResponse.status() === 200) {
      const content = await page.content();
      if (content.includes('500') || content.includes('SERVER ERROR')) {
        console.log('   ❌ Still showing 500 error');
        await page.screenshot({ path: 'screenshots/students-still-failing.png' });
      } else {
        console.log('   ✅ Students page working! (HTTP 200)');
      }
    } else {
      console.log(`   ❌ HTTP ${studentsResponse.status()}`);
    }
    
    // Test Onboarding Wizard
    console.log('\n3. Testing Onboarding Wizard...');
    const wizardResponse = await page.goto('https://admin.mapservices.in/admin/onboarding-wizard', {
      waitUntil: 'networkidle',
      timeout: 20000
    });
    await page.waitForTimeout(2000);
    
    if (wizardResponse.status() === 200) {
      const content = await page.content();
      if (content.includes('500') || content.includes('SERVER ERROR')) {
        console.log('   ❌ Still showing 500 error');
        await page.screenshot({ path: 'screenshots/wizard-still-failing.png' });
      } else {
        console.log('   ✅ Onboarding Wizard working! (HTTP 200)');
      }
    } else {
      console.log(`   ❌ HTTP ${wizardResponse.status()}`);
    }
    
    console.log('\n✅ Test complete!');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }

  await browser.close();
})();

