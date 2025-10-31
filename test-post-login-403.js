import { chromium } from 'playwright';

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        console.log('🚀 Testing Admin Dashboard Access After Login...');

        // Step 1: Login to admin panel
        console.log('📋 Step 1: Login to admin panel');
        await page.goto('https://admin.mapservices.in/admin/login');
        await page.waitForLoadState('networkidle');

        await page.locator('input[type="email"]').fill('admin@mapservices.in');
        await page.locator('input[type="password"]').fill('admin123');
        await page.locator('button[type="submit"]').click();
        await page.waitForTimeout(3000);

        const currentUrl = page.url();
        console.log(`Current URL after login: ${currentUrl}`);

        if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
            console.log('✅ Login successful!');

            // Step 2: Try to access dashboard
            console.log('📋 Step 2: Try to access dashboard');
            await page.goto('https://admin.mapservices.in/admin');
            await page.waitForTimeout(3000);

            const dashboardUrl = page.url();
            console.log(`Dashboard URL: ${dashboardUrl}`);

            // Check for 403 error
            const pageContent = await page.content();
            if (pageContent.includes('403 Forbidden')) {
                console.log('❌ 403 Forbidden error detected on dashboard');
                
                // Extract error details
                const errorMatch = pageContent.match(/<h1[^>]*>.*?403.*?<\/h1>|<h2[^>]*>.*?Forbidden.*?<\/h2>|<div[^>]*class="[^"]*error[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
                if (errorMatch) {
                    console.log('Error content:', errorMatch[0]);
                }
            } else if (dashboardUrl.includes('/admin') && !dashboardUrl.includes('/login')) {
                console.log('✅ Dashboard accessible!');
                
                // Step 3: Test navigation to other admin pages
                console.log('📋 Step 3: Test navigation to other admin pages');
                
                // Try to find navigation links
                const navLinks = await page.locator('nav a, .fi-sidebar a').all();
                console.log(`Found ${navLinks.length} navigation links`);
                
                for (let i = 0; i < Math.min(navLinks.length, 5); i++) {
                    try {
                        const link = navLinks[i];
                        const href = await link.getAttribute('href');
                        const text = await link.textContent();
                        
                        if (href && href.startsWith('/admin')) {
                            console.log(`Testing link: ${text} -> ${href}`);
                            await link.click();
                            await page.waitForTimeout(2000);
                            
                            const newUrl = page.url();
                            const newContent = await page.content();
                            
                            if (newContent.includes('403 Forbidden')) {
                                console.log(`❌ 403 error on ${href}`);
                            } else {
                                console.log(`✅ ${href} accessible`);
                            }
                            
                            // Go back to dashboard
                            await page.goto('https://admin.mapservices.in/admin');
                            await page.waitForTimeout(1000);
                        }
                    } catch (error) {
                        console.log(`Error testing link ${i}: ${error.message}`);
                    }
                }
            } else {
                console.log('❌ Dashboard redirecting back to login');
            }
        } else {
            console.log('❌ Login failed - still on login page');
        }

    } catch (error) {
        console.error('An error occurred during the test:', error);
        console.log(`Current URL: ${page.url()}`);
    } finally {
        await browser.close();
    }
})();



