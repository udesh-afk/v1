const { chromium } = require('@playwright/test');

async function testMultiplePasswords() {
  console.log('🔐 Testing MAP-HMS Login with Multiple Passwords...');
  
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    
    console.log('1. Loading login page...');
    await page.goto('https://admin.mapservices.in/admin/login', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    const passwords = ['admin123', 'admin', 'password', '123456', 'map123', 'mapadmin', 'admin@map.dev'];
    
    for (const password of passwords) {
      console.log(`\n🔑 Testing password: ${password}`);
      
      // Clear and fill form
      await page.fill('input[type="email"]', 'admin@map.dev');
      await page.fill('input[type="password"]', password);
      
      // Submit form
      await page.click('button[type="submit"]');
      
      // Wait for response
      await page.waitForTimeout(3000);
      
      // Check URL
      const currentUrl = page.url();
      console.log(`   URL: ${currentUrl}`);
      
      if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
        console.log(`✅ LOGIN SUCCESSFUL with password: ${password}`);
        
        // Take screenshot
        await page.screenshot({ path: `admin-login-success-${password}.png` });
        console.log(`📸 Screenshot saved: admin-login-success-${password}.png`);
        
        // Check dashboard elements
        const dashboardElements = await page.locator('.fi-main-content, .dashboard').count();
        console.log(`📊 Dashboard elements found: ${dashboardElements}`);
        
        break; // Exit loop on success
        
      } else {
        console.log(`❌ Login failed with password: ${password}`);
        
        // Check for error messages
        const errorMessages = await page.locator('.fi-notification, .error, .alert-danger, [role="alert"]').count();
        if (errorMessages > 0) {
          const errorText = await page.locator('.fi-notification, .error, .alert-danger, [role="alert"]').first().textContent();
          console.log(`   Error: ${errorText}`);
        }
      }
    }
    
    // If all passwords failed, take a final screenshot
    const finalUrl = page.url();
    if (finalUrl.includes('/login')) {
      await page.screenshot({ path: 'admin-login-all-failed.png' });
      console.log('📸 Final screenshot saved: admin-login-all-failed.png');
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  } finally {
    await browser.close();
    console.log('🏁 Password testing completed');
  }
}

testMultiplePasswords();



