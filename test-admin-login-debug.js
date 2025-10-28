import { chromium } from 'playwright';

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        console.log('🚀 Testing Admin Login Debug...');

        // Step 1: Access admin login page
        console.log('📋 Step 1: Access admin login page');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');

        // Check if it's an email login page
        const isEmailLoginPage = await page.locator('input[type="email"]').isVisible();

        if (isEmailLoginPage) {
            console.log('✅ Email login page detected');

            // Step 2: Enter admin email
            console.log('📋 Step 2: Enter admin email');
            await page.locator('input[type="email"]').fill('admin@mapservices.in');

            // Step 3: Enter password
            console.log('📋 Step 3: Enter password');
            await page.locator('input[type="password"]').fill('admin123');

            // Step 4: Click Login
            console.log('📋 Step 4: Click Login');
            await page.locator('button[type="submit"]').click();
            
            // Wait for response
            await page.waitForTimeout(3000);

            // Step 5: Check login status
            console.log('📋 Step 5: Check login status');
            const currentUrl = page.url();
            console.log(`Current URL: ${currentUrl}`);

            if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
                console.log('✅ Admin Login successful!');
                
                // Try to access dashboard
                console.log('📋 Step 6: Try to access dashboard');
                await page.goto('https://admin.mapservices.in/admin');
                await page.waitForTimeout(2000);
                
                const dashboardUrl = page.url();
                console.log(`Dashboard URL: ${dashboardUrl}`);
                
                if (dashboardUrl.includes('/admin') && !dashboardUrl.includes('/login')) {
                    console.log('🎉 SUCCESS! Admin dashboard accessible!');
                } else {
                    console.log('❌ Dashboard redirecting back to login');
                    const pageContent = await page.content();
                    if (pageContent.includes('403 Forbidden')) {
                        console.log('❌ Getting 403 Forbidden error');
                    }
                }
            } else {
                console.log('❌ Admin Login failed - still on login page');
                
                // Check for error messages
                const errorMessages = await page.locator('.fi-fo-field-wrp-error, .fi-notification, .alert-danger').all();
                if (errorMessages.length > 0) {
                    for (const error of errorMessages) {
                        const text = await error.textContent();
                        if (text && text.trim()) {
                            console.log(`Error message: ${text.trim()}`);
                        }
                    }
                }
            }
        } else {
            console.log('❌ Email login page not detected');
            console.log(`Current URL: ${page.url()}`);
        }

    } catch (error) {
        console.error('An error occurred during the test:', error);
        console.log(`Current URL: ${page.url()}`);
    } finally {
        await browser.close();
    }
})();



