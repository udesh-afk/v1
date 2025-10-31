const { chromium } = require('@playwright/test');

async function testAdminLogin() {
  console.log('🚀 Testing MAP-HMS Admin Login...');
  
  const browser = await chromium.launch({ 
    headless: false, // Set to true for headless testing
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    
    console.log('1. Loading login page...');
    await page.goto('https://admin.mapservices.in/admin/login', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('2. Checking form elements...');
    const emailField = await page.locator('input[type="email"]').count();
    const passwordField = await page.locator('input[type="password"]').count();
    console.log(`Email fields: ${emailField}, Password fields: ${passwordField}`);
    
    console.log('3. Attempting login with admin@map.dev...');
    await page.fill('input[type="email"]', 'admin@map.dev');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    
    console.log('4. Waiting for response...');
    await page.waitForTimeout(5000);
    
    const currentUrl = page.url();
    console.log(`Current URL: ${currentUrl}`);
    
    if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
      console.log('✅ LOGIN SUCCESSFUL!');
      
      // Check for dashboard elements
      const dashboardElements = await page.locator('.fi-main-content, .dashboard').count();
      console.log(`Dashboard elements found: ${dashboardElements}`);
      
      // Take screenshot
      await page.screenshot({ path: 'admin-login-success.png' });
      console.log('📸 Screenshot saved: admin-login-success.png');
      
    } else {
      console.log('❌ Login failed - trying alternative password...');
      
      // Try with different password
      await page.fill('input[type="password"]', 'admin');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);
      
      const newUrl = page.url();
      console.log(`URL after retry: ${newUrl}`);
      
      if (newUrl.includes('/admin') && !newUrl.includes('/login')) {
        console.log('✅ LOGIN SUCCESSFUL with password: admin');
        await page.screenshot({ path: 'admin-login-success-alt.png' });
        console.log('📸 Screenshot saved: admin-login-success-alt.png');
      } else {
        console.log('❌ Login failed with both passwords');
        
        // Check for error messages
        const errorMessages = await page.locator('.fi-notification, .error, [role="alert"]').count();
        console.log(`Error messages found: ${errorMessages}`);
        
        if (errorMessages > 0) {
          const errorText = await page.locator('.fi-notification, .error, [role="alert"]').first().textContent();
          console.log(`Error message: ${errorText}`);
        }
        
        await page.screenshot({ path: 'admin-login-failed.png' });
        console.log('📸 Screenshot saved: admin-login-failed.png');
      }
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  } finally {
    await browser.close();
    console.log('🏁 Test completed');
  }
}

testAdminLogin();



