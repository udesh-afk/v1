const { chromium } = require('playwright');

async function testAdminPanelAccess() {
    console.log('🚀 Testing Admin Panel Access...');
    
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    try {
        // Step 1: Login
        console.log('📋 Step 1: Login to admin panel');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');
        
        await page.locator('input[type="email"]').fill('admin@mapservices.in');
        await page.locator('input[type="password"]').fill('admin123');
        await page.locator('button[type="submit"]').click();
        await page.waitForTimeout(5000);
        
        // Step 2: Check if login successful
        const currentUrl = page.url();
        console.log(`Current URL: ${currentUrl}`);
        
        if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
            console.log('✅ Login successful!');
            
            // Step 3: Try to access test page
            console.log('📋 Step 2: Try to access test page');
            await page.goto('https://admin.mapservices.in/admin/test-page');
            await page.waitForTimeout(3000);
            
            const testPageUrl = page.url();
            console.log(`Test page URL: ${testPageUrl}`);
            
            if (testPageUrl.includes('/test-page')) {
                console.log('🎉 SUCCESS! Test page accessible - 403 issue resolved!');
                
                // Get page content
                const content = await page.locator('body').textContent();
                console.log('Page content:', content);
                
            } else {
                console.log('❌ Test page not accessible - still getting redirected');
                const bodyText = await page.locator('body').textContent();
                if (bodyText.includes('403') || bodyText.includes('Forbidden')) {
                    console.log('❌ Still getting 403 Forbidden error');
                } else {
                    console.log('❌ Different error:', bodyText.substring(0, 200));
                }
            }
            
        } else {
            console.log('❌ Login failed - still on login page');
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        await browser.close();
    }
}

testAdminPanelAccess().catch(console.error);



