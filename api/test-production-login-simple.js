import { chromium } from 'playwright';

(async () => {
  console.log('🔐 Testing Production Login...\n');
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();
  
  try {
    // Step 1: Navigate to login page
    console.log('Step 1: Navigating to login page...');
    await page.goto('https://admin.mapservices.in/admin/login', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    console.log('✅ Page loaded:', page.url());
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/login-check-1-page-loaded.png', fullPage: true });
    
    // Step 2: Check if login form exists
    console.log('\nStep 2: Checking login form...');
    const emailInput = await page.locator('input[type="email"], input[name="email"]').first().isVisible();
    const passwordInput = await page.locator('input[type="password"]').first().isVisible();
    const submitButton = await page.locator('button[type="submit"]').first().isVisible();
    
    console.log(`   Email input: ${emailInput ? '✅' : '❌'}`);
    console.log(`   Password input: ${passwordInput ? '✅' : '❌'}`);
    console.log(`   Submit button: ${submitButton ? '✅' : '❌'}`);
    
    if (!emailInput || !passwordInput || !submitButton) {
      throw new Error('Login form elements not found');
    }
    
    // Step 3: Fill login form
    console.log('\nStep 3: Filling login form...');
    await page.locator('input[type="email"], input[name="email"]').first().fill('admin@mapservices.in');
    await page.locator('input[type="password"]').first().fill('Admin@12345');
    console.log('✅ Form filled');
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/login-check-2-form-filled.png', fullPage: true });
    
    // Step 4: Submit login
    console.log('\nStep 4: Submitting login...');
    await page.locator('button[type="submit"]').first().click();
    
    // Wait for response
    await page.waitForLoadState('networkidle', { timeout: 15000 });
    await page.waitForTimeout(3000);
    
    // Take screenshot after submit
    await page.screenshot({ path: 'test-results/login-check-3-after-submit.png', fullPage: true });
    
    // Step 5: Check result
    console.log('\nStep 5: Checking login result...');
    const currentUrl = page.url();
    console.log(`   Current URL: ${currentUrl}`);
    
    const pageTitle = await page.title();
    console.log(`   Page title: ${pageTitle}`);
    
    // Check for error messages
    const errorElements = await page.locator('.text-danger, .fi-alert-danger, [role="alert"], .error').count();
    if (errorElements > 0) {
      const errorText = await page.locator('.text-danger, .fi-alert-danger, [role="alert"]').first().textContent().catch(() => '');
      console.log(`   ❌ Error found: ${errorText}`);
    }
    
    if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
      console.log('\n✅ LOGIN SUCCESSFUL!');
      console.log(`   Redirected to: ${currentUrl}`);
    } else if (currentUrl.includes('/login')) {
      console.log('\n❌ LOGIN FAILED - Still on login page');
      const bodyText = await page.textContent('body').catch(() => '');
      if (bodyText.includes('credentials') || bodyText.includes('invalid') || bodyText.includes('error')) {
        console.log('   Reason: Invalid credentials or error message present');
      }
    } else {
      console.log(`\n⚠️  UNEXPECTED: Redirected to: ${currentUrl}`);
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    await page.screenshot({ path: 'test-results/login-check-ERROR.png', fullPage: true });
  } finally {
    await browser.close();
  }
})();

