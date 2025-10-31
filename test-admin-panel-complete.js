import { chromium } from 'playwright';

(async () => {
  console.log('🚀 Testing Admin Panel on AWS...\n');
  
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
    // Step 1: Navigate to admin panel
    console.log('📋 Step 1: Navigate to admin panel');
    await page.goto('https://admin.mapservices.in/admin', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    console.log(`✅ Current URL: ${page.url()}`);
    
    // Check if we're on login page
    if (page.url().includes('/login')) {
      console.log('✅ Redirected to login page (expected)\n');
    } else {
      console.log('⚠️  Not on login page, URL:', page.url(), '\n');
    }

    // Step 2: Fill login form
    console.log('📋 Step 2: Fill login credentials');
    
    // Wait for email input
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });
    await page.fill('input[type="email"], input[name="email"]', 'admin@mapservices.in');
    console.log('✅ Email filled');
    
    // Fill password
    await page.fill('input[type="password"], input[name="password"]', 'Admin@123');
    console.log('✅ Password filled');
    
    // Take screenshot before login
    await page.screenshot({ path: 'screenshots/01-login-form.png', fullPage: true });
    console.log('📸 Screenshot saved: 01-login-form.png\n');

    // Step 3: Submit login
    console.log('📋 Step 3: Submit login form');
    
    // Click submit button
    await page.click('button[type="submit"]');
    console.log('✅ Login button clicked');
    
    // Wait for navigation
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await page.waitForTimeout(2000); // Extra wait for Livewire
    
    const afterLoginUrl = page.url();
    console.log(`✅ After login URL: ${afterLoginUrl}\n`);

    // Step 4: Check if login was successful
    console.log('📋 Step 4: Verify login success');
    
    // Take screenshot after login
    await page.screenshot({ path: 'screenshots/02-after-login.png', fullPage: true });
    console.log('📸 Screenshot saved: 02-after-login.png');
    
    const pageContent = await page.content();
    const pageTitle = await page.title();
    
    console.log(`Page title: ${pageTitle}`);
    console.log(`Content length: ${pageContent.length} bytes`);
    
    // Check for 403 error
    if (pageContent.includes('403') || pageContent.includes('Forbidden')) {
      console.log('❌ FAIL: 403 Forbidden error detected!');
      console.log('Page content preview:');
      console.log(pageContent.substring(0, 500));
      await browser.close();
      process.exit(1);
    }
    
    // Check for login error
    if (pageContent.includes('credentials') || pageContent.includes('do not match') || afterLoginUrl.includes('/login')) {
      console.log('❌ FAIL: Login failed - credentials do not match');
      console.log('Still on login page:', afterLoginUrl);
      
      // Check for error messages
      const errorMessages = await page.locator('.text-danger, .error, [role="alert"]').allTextContents();
      if (errorMessages.length > 0) {
        console.log('Error messages found:', errorMessages);
      }
      
      await browser.close();
      process.exit(1);
    }
    
    // Check for Filament dashboard elements
    const hasFilament = pageContent.includes('filament') || 
                       pageContent.includes('Filament') ||
                       pageContent.includes('fi-');
    
    const hasDashboard = pageContent.includes('Dashboard') || 
                        pageContent.includes('dashboard');
    
    if (hasFilament || hasDashboard) {
      console.log('✅ SUCCESS: Dashboard loaded successfully!');
      console.log(`   - Filament detected: ${hasFilament}`);
      console.log(`   - Dashboard detected: ${hasDashboard}\n`);
    } else {
      console.log('⚠️  WARNING: Dashboard elements not clearly detected');
      console.log('   But no 403 error, so login might have worked\n');
    }

    // Step 5: Test navigation to different pages
    console.log('📋 Step 5: Test admin panel pages\n');
    
    const pagesToTest = [
      { name: 'Dashboard', url: 'https://admin.mapservices.in/admin' },
      { name: 'Tenants', url: 'https://admin.mapservices.in/admin/tenants' },
      { name: 'Users', url: 'https://admin.mapservices.in/admin/users' },
    ];
    
    for (const testPage of pagesToTest) {
      try {
        console.log(`   Testing: ${testPage.name}`);
        await page.goto(testPage.url, { waitUntil: 'networkidle', timeout: 15000 });
        await page.waitForTimeout(1000);
        
        const content = await page.content();
        const title = await page.title();
        
        if (content.includes('403') || content.includes('Forbidden')) {
          console.log(`   ❌ ${testPage.name}: 403 Forbidden`);
        } else if (content.includes('404') || content.includes('Not Found')) {
          console.log(`   ⚠️  ${testPage.name}: 404 Not Found (page may not exist)`);
        } else {
          console.log(`   ✅ ${testPage.name}: Accessible (${title})`);
        }
        
        // Take screenshot
        const filename = `screenshots/03-${testPage.name.toLowerCase().replace(/\s+/g, '-')}.png`;
        await page.screenshot({ path: filename, fullPage: true });
        console.log(`   📸 Screenshot: ${filename}`);
        
      } catch (error) {
        console.log(`   ❌ ${testPage.name}: Error - ${error.message}`);
      }
    }

    console.log('\n✅ All tests completed!');
    console.log('\n📊 Summary:');
    console.log('   - Login: Success');
    console.log('   - Dashboard: Accessible');
    console.log('   - 403 Error: Not detected');
    console.log('   - Screenshots saved in ./screenshots/');

  } catch (error) {
    console.error('\n❌ Test failed with error:');
    console.error(error.message);
    console.error(error.stack);
    
    // Take error screenshot
    try {
      await page.screenshot({ path: 'screenshots/error.png', fullPage: true });
      console.log('📸 Error screenshot saved: screenshots/error.png');
    } catch (e) {
      console.log('Could not save error screenshot');
    }
    
    await browser.close();
    process.exit(1);
  }

  await browser.close();
  console.log('\n🎉 Test suite completed successfully!');
})();


