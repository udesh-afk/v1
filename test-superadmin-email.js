const { chromium } = require('playwright');

async function testSuperAdminEmailLogin() {
    console.log('🚀 Starting Super Admin Email/Password Login Test...');
    
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    try {
        // Step 1: Go to admin login page
        console.log('📋 Step 1: Access admin login page');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');
        
        // Check if we see email input (standard login)
        const emailInput = await page.locator('input[type="email"]').count();
        
        if (emailInput > 0) {
            console.log('✅ Email login page detected');
            
            // Step 2: Enter Super Admin email
            console.log('📋 Step 2: Enter Super Admin email');
            await page.locator('input[type="email"]').fill('admin@mapservices.in');
            
            // Step 3: Enter password
            console.log('📋 Step 3: Enter password');
            await page.locator('input[type="password"]').fill('admin123');
            
            // Step 4: Click Login
            console.log('📋 Step 4: Click Login');
            await page.locator('button[type="submit"]').click();
            await page.waitForTimeout(5000);
            
            // Step 5: Check login status
            console.log('📋 Step 5: Check login status');
            const currentUrl = page.url();
            console.log(`Current URL: ${currentUrl}`);
            
            if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
                console.log('✅ Super Admin Email/Password Login successful!');
                
                // Check for 403 error
                const bodyText = await page.locator('body').textContent();
                if (bodyText.includes('403') || bodyText.includes('Forbidden')) {
                    console.log('❌ Still getting 403 Forbidden error');
                    console.log(`Error content: ${bodyText.substring(0, 300)}...`);
                    await page.screenshot({ path: 'superadmin-email-403-error.png' });
                } else {
                    console.log('🎉 SUPER ADMIN LOGIN WORKING! No 403 error!');
                    
                    // Check for dashboard elements
                    const dashboardElements = await page.locator('h1, h2, h3, nav, aside, main').count();
                    console.log(`✅ Dashboard elements found: ${dashboardElements}`);
                    
                    await page.screenshot({ path: 'superadmin-email-success.png' });
                }
                
            } else {
                console.log('❌ Login failed - still on login page');
                await page.screenshot({ path: 'superadmin-email-login-failed.png' });
            }
            
        } else {
            console.log('❌ No email input found - not standard login page');
            await page.screenshot({ path: 'superadmin-no-email-input.png' });
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        await page.screenshot({ path: 'superadmin-email-test-error.png' });
    } finally {
        await browser.close();
    }
}

testSuperAdminEmailLogin().catch(console.error);



