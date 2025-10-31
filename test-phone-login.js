const { chromium } = require('@playwright/test');

async function testPhoneLogin() {
  console.log('🚀 Testing MAP-HMS Phone/OTP Login...');
  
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
    
    console.log('2. Checking if phone login is available...');
    
    // Look for phone input field
    const phoneField = await page.locator('input[type="tel"], input[placeholder*="phone"], input[placeholder*="Phone"]').count();
    console.log(`Phone fields found: ${phoneField}`);
    
    if (phoneField > 0) {
      console.log('3. Phone login available - testing with +910000000000...');
      
      await page.fill('input[type="tel"], input[placeholder*="phone"], input[placeholder*="Phone"]', '+910000000000');
      await page.click('button:has-text("Send OTP"), button:has-text("Send"), button[type="submit"]');
      
      await page.waitForTimeout(3000);
      
      // Check for OTP field
      const otpField = await page.locator('input[placeholder*="OTP"], input[placeholder*="otp"]').count();
      console.log(`OTP fields found: ${otpField}`);
      
      if (otpField > 0) {
        console.log('4. OTP field found - checking for OTP in notifications...');
        
        // Look for OTP in notifications (development mode)
        const notifications = await page.locator('.fi-notification, .notification, .alert').count();
        console.log(`Notifications found: ${notifications}`);
        
        if (notifications > 0) {
          const notificationText = await page.locator('.fi-notification, .notification, .alert').first().textContent();
          console.log(`Notification: ${notificationText}`);
          
          // Extract OTP if present
          const otpMatch = notificationText.match(/\d{6}/);
          if (otpMatch) {
            const otp = otpMatch[0];
            console.log(`5. Found OTP: ${otp} - entering...`);
            
            await page.fill('input[placeholder*="OTP"], input[placeholder*="otp"]', otp);
            await page.click('button:has-text("Verify"), button:has-text("Login"), button[type="submit"]');
            
            await page.waitForTimeout(3000);
            
            const currentUrl = page.url();
            console.log(`Current URL: ${currentUrl}`);
            
            if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
              console.log('✅ PHONE LOGIN SUCCESSFUL!');
              await page.screenshot({ path: 'phone-login-success.png' });
              console.log('📸 Screenshot saved: phone-login-success.png');
              
              // Test admin pages
              await testAllAdminPages(page);
              
            } else {
              console.log('❌ Phone login failed');
              await page.screenshot({ path: 'phone-login-failed.png' });
            }
          }
        }
      }
    } else {
      console.log('❌ Phone login not available - only email/password form found');
      await page.screenshot({ path: 'login-form-only.png' });
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  } finally {
    await browser.close();
    console.log('🏁 Phone login test completed');
  }
}

async function testAllAdminPages(page) {
  console.log('🔍 Testing all admin pages...');
  
  const adminPages = [
    { path: '/admin', name: 'Dashboard' },
    { path: '/admin/tenants', name: 'Tenants' },
    { path: '/admin/users', name: 'Users' },
    { path: '/admin/campuses', name: 'Campuses' },
    { path: '/admin/hostels', name: 'Hostels' },
    { path: '/admin/rooms', name: 'Rooms' },
    { path: '/admin/students', name: 'Students' },
    { path: '/admin/staff', name: 'Staff' },
    { path: '/admin/reports', name: 'Reports' },
    { path: '/admin/settings', name: 'Settings' }
  ];
  
  for (const pageInfo of adminPages) {
    try {
      console.log(`Testing ${pageInfo.name} (${pageInfo.path})...`);
      
      await page.goto(`https://admin.mapservices.in${pageInfo.path}`, { 
        waitUntil: 'networkidle',
        timeout: 10000 
      });
      
      const title = await page.title();
      console.log(`  ✅ ${pageInfo.name} loaded - Title: ${title}`);
      
      const screenshotName = `admin-${pageInfo.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      await page.screenshot({ path: screenshotName });
      console.log(`  📸 Screenshot saved: ${screenshotName}`);
      
    } catch (error) {
      console.log(`  ❌ ${pageInfo.name} failed: ${error.message}`);
    }
  }
  
  console.log('✅ All admin pages tested!');
}

testPhoneLogin();



