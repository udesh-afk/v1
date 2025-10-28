import { chromium } from 'playwright';

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        console.log('🚀 Testing Specific Admin Resources for 403 Errors...');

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

            // Test different admin resources
            const testUrls = [
                'https://admin.mapservices.in/admin',
                'https://admin.mapservices.in/admin/dashboard',
                'https://admin.mapservices.in/admin/users',
                'https://admin.mapservices.in/admin/tenants',
                'https://admin.mapservices.in/admin/reports',
                'https://admin.mapservices.in/admin/settings',
                'https://admin.mapservices.in/admin/profile',
                'https://admin.mapservices.in/admin/logout'
            ];

            for (const testUrl of testUrls) {
                console.log(`\n📋 Testing: ${testUrl}`);
                try {
                    await page.goto(testUrl);
                    await page.waitForTimeout(2000);

                    const response = await page.waitForResponse(response => 
                        response.url().includes('/admin'), { timeout: 5000 }
                    ).catch(() => null);

                    const finalUrl = page.url();
                    const pageContent = await page.content();

                    if (pageContent.includes('403 Forbidden')) {
                        console.log(`❌ 403 Forbidden error on ${testUrl}`);
                        
                        // Try to extract error details
                        const errorMatch = pageContent.match(/<h1[^>]*>.*?403.*?<\/h1>|<h2[^>]*>.*?Forbidden.*?<\/h2>|<div[^>]*class="[^"]*error[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
                        if (errorMatch) {
                            console.log(`Error content: ${errorMatch[0].substring(0, 200)}...`);
                        }
                    } else if (finalUrl.includes('/admin') && !finalUrl.includes('/login')) {
                        console.log(`✅ ${testUrl} accessible`);
                    } else if (finalUrl.includes('/login')) {
                        console.log(`⚠️ ${testUrl} redirected to login`);
                    } else {
                        console.log(`⚠️ ${testUrl} redirected to: ${finalUrl}`);
                    }

                    // Check response status if available
                    if (response) {
                        console.log(`Response status: ${response.status()}`);
                    }

                } catch (error) {
                    console.log(`❌ Error testing ${testUrl}: ${error.message}`);
                }
            }

            // Test navigation through the UI
            console.log('\n📋 Testing UI Navigation...');
            await page.goto('https://admin.mapservices.in/admin');
            await page.waitForTimeout(2000);

            // Look for navigation links
            const navLinks = await page.locator('nav a, .fi-sidebar a, [data-fi-sidebar-item] a').all();
            console.log(`Found ${navLinks.length} navigation links`);

            for (let i = 0; i < Math.min(navLinks.length, 10); i++) {
                try {
                    const link = navLinks[i];
                    const href = await link.getAttribute('href');
                    const text = await link.textContent();
                    
                    if (href && href.startsWith('/admin') && !href.includes('/logout')) {
                        console.log(`\nTesting navigation link: ${text} -> ${href}`);
                        
                        await link.click();
                        await page.waitForTimeout(2000);
                        
                        const newUrl = page.url();
                        const newContent = await page.content();
                        
                        if (newContent.includes('403 Forbidden')) {
                            console.log(`❌ 403 error on navigation to ${href}`);
                        } else if (newUrl.includes('/admin') && !newUrl.includes('/login')) {
                            console.log(`✅ Navigation to ${href} successful`);
                        } else {
                            console.log(`⚠️ Navigation to ${href} redirected to: ${newUrl}`);
                        }
                        
                        // Go back to dashboard
                        await page.goto('https://admin.mapservices.in/admin');
                        await page.waitForTimeout(1000);
                    }
                } catch (error) {
                    console.log(`Error testing navigation link ${i}: ${error.message}`);
                }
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



