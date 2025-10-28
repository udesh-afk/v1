import { chromium } from 'playwright';

(async () => {
    const browser = await chromium.launch({ headless: false }); // Run in visible mode for debugging
    const page = await browser.newPage();

    try {
        console.log('🚀 Detailed Admin Login Debug...');

        // Step 1: Access admin login page
        console.log('📋 Step 1: Access admin login page');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');

        // Check if it's an email login page
        const isEmailLoginPage = await page.locator('input[type="email"]').isVisible();
        console.log(`Email login page detected: ${isEmailLoginPage}`);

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
            
            // Wait for response and check for errors
            await page.waitForTimeout(5000);

            // Check for any error messages
            const errorMessages = await page.locator('.fi-fo-field-wrp-error, .fi-notification, .alert-danger, .text-danger').all();
            if (errorMessages.length > 0) {
                console.log('❌ Error messages found:');
                for (const error of errorMessages) {
                    const text = await error.textContent();
                    if (text && text.trim()) {
                        console.log(`  - ${text.trim()}`);
                    }
                }
            }

            // Step 5: Check login status
            console.log('📋 Step 5: Check login status');
            const currentUrl = page.url();
            console.log(`Current URL: ${currentUrl}`);

            if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
                console.log('✅ Admin Login successful!');
                
                // Try to access dashboard
                console.log('📋 Step 6: Try to access dashboard');
                await page.goto('https://admin.mapservices.in/admin');
                await page.waitForTimeout(3000);
                
                const dashboardUrl = page.url();
                console.log(`Dashboard URL: ${dashboardUrl}`);
                
                const pageContent = await page.content();
                if (pageContent.includes('403 Forbidden')) {
                    console.log('❌ 403 Forbidden error on dashboard');
                    
                    // Try to extract error details
                    const errorMatch = pageContent.match(/<h1[^>]*>.*?403.*?<\/h1>|<h2[^>]*>.*?Forbidden.*?<\/h2>|<div[^>]*class="[^"]*error[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
                    if (errorMatch) {
                        console.log('Error content:', errorMatch[0]);
                    }
                } else if (dashboardUrl.includes('/admin') && !dashboardUrl.includes('/login')) {
                    console.log('✅ Dashboard accessible!');
                } else {
                    console.log('❌ Dashboard redirecting back to login');
                }
            } else {
                console.log('❌ Admin Login failed - still on login page');
                
                // Check if there are any validation errors
                const validationErrors = await page.locator('[data-validation-error]').all();
                if (validationErrors.length > 0) {
                    console.log('❌ Validation errors found:');
                    for (const error of validationErrors) {
                        const text = await error.textContent();
                        if (text && text.trim()) {
                            console.log(`  - ${text.trim()}`);
                        }
                    }
                }
            }
        } else {
            console.log('❌ Email login page not detected');
            console.log(`Current URL: ${page.url()}`);
        }

        // Keep browser open for manual inspection
        console.log('📋 Browser will stay open for 30 seconds for manual inspection...');
        await page.waitForTimeout(30000);

    } catch (error) {
        console.error('An error occurred during the test:', error);
        console.log(`Current URL: ${page.url()}`);
    } finally {
        await browser.close();
    }
})();



