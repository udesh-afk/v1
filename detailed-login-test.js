const { chromium } = require('@playwright/test');

async function detailedLoginTest() {
  console.log('🔍 Detailed MAP-HMS Login Analysis...');
  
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
    
    console.log('2. Analyzing page content...');
    const title = await page.title();
    console.log(`Page title: ${title}`);
    
    // Check for any error messages on page load
    const initialErrors = await page.locator('.error, .alert, .notification').count();
    console.log(`Initial error messages: ${initialErrors}`);
    
    console.log('3. Checking form structure...');
    const emailField = await page.locator('input[type="email"]');
    const passwordField = await page.locator('input[type="password"]');
    const submitButton = await page.locator('button[type="submit"]');
    
    console.log(`Email field exists: ${await emailField.count() > 0}`);
    console.log(`Password field exists: ${await passwordField.count() > 0}`);
    console.log(`Submit button exists: ${await submitButton.count() > 0}`);
    
    // Check if fields are enabled
    console.log(`Email field enabled: ${await emailField.isEnabled()}`);
    console.log(`Password field enabled: ${await passwordField.isEnabled()}`);
    console.log(`Submit button enabled: ${await submitButton.isEnabled()}`);
    
    console.log('4. Testing with admin@map.dev...');
    await emailField.fill('admin@map.dev');
    await passwordField.fill('admin123');
    
    // Check if values were filled
    const emailValue = await emailField.inputValue();
    const passwordValue = await passwordField.inputValue();
    console.log(`Email value: ${emailValue}`);
    console.log(`Password value: ${passwordValue ? '[FILLED]' : '[EMPTY]'}`);
    
    console.log('5. Submitting form...');
    await submitButton.click();
    
    console.log('6. Waiting for response...');
    await page.waitForTimeout(3000);
    
    // Check for any network requests
    console.log('7. Checking for error messages...');
    const errorMessages = await page.locator('.fi-notification, .error, .alert-danger, [role="alert"], .text-red-500').count();
    console.log(`Error messages found: ${errorMessages}`);
    
    if (errorMessages > 0) {
      const errorTexts = await page.locator('.fi-notification, .error, .alert-danger, [role="alert"], .text-red-500').allTextContents();
      console.log('Error messages:', errorTexts);
    }
    
    // Check current URL
    const currentUrl = page.url();
    console.log(`Current URL: ${currentUrl}`);
    
    // Check if we're still on login page
    if (currentUrl.includes('/login')) {
      console.log('❌ Still on login page - login failed');
      
      // Try to find any validation errors
      const validationErrors = await page.locator('.invalid-feedback, .text-danger, .error-message').count();
      console.log(`Validation errors: ${validationErrors}`);
      
      if (validationErrors > 0) {
        const validationTexts = await page.locator('.invalid-feedback, .text-danger, .error-message').allTextContents();
        console.log('Validation errors:', validationTexts);
      }
      
    } else {
      console.log('✅ Redirected away from login page');
    }
    
    // Take final screenshot
    await page.screenshot({ path: 'admin-login-detailed.png' });
    console.log('📸 Detailed screenshot saved: admin-login-detailed.png');
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  } finally {
    await browser.close();
    console.log('🏁 Detailed test completed');
  }
}

detailedLoginTest();



