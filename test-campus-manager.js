const { chromium } = require('playwright');

async function testCampusManagerPanel() {
    console.log('🚀 Testing Campus Manager Panel Access...');
    
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    try {
        // Step 1: Go to campus-manager login page
        console.log('📋 Step 1: Access campus-manager login page');
        await page.goto('https://admin.mapservices.in/campus-manager/login');
        await page.waitForLoadState('networkidle');
        
        // Check if we see phone input (OTP login)
        const phoneInput = await page.locator('input[type="tel"], input[placeholder*="phone"], input[placeholder*="Phone"]').count();
        
        if (phoneInput > 0) {
            console.log('✅ OTP Login page detected for campus-manager');
            
            // Step 2: Enter Super Admin phone number
            console.log('📋 Step 2: Enter Super Admin phone number');
            await page.locator('input[type="tel"], input[placeholder*="phone"], input[placeholder*="Phone"]').first().fill('+910000000000');
            
            // Step 3: Click Send OTP
            console.log('📋 Step 3: Click Send OTP');
            await page.locator('button:has-text("Send OTP"), button:has-text("Send"), button[type="submit"]').first().click();
            await page.waitForTimeout(3000);
            
            // Step 4: Check for OTP notification (development mode)
            console.log('📋 Step 4: Check for OTP notification');
            const notifications = await page.locator('.fi-notification, .notification, [role="alert"]').count();
            
            if (notifications > 0) {
                console.log('✅ OTP notification found');
                
                // Get OTP from notification
                const notificationText = await page.locator('.fi-notification, .notification, [role="alert"]').first().textContent();
                console.log(`Notification: ${notificationText}`);
                
                // Extract OTP (look for 6-digit number)
                const otpMatch = notificationText.match(/(\d{6})/);
                if (otpMatch) {
                    const otp = otpMatch[1];
                    console.log(`✅ OTP found: ${otp}`);
                    
                    // Step 5: Enter OTP
                    console.log('📋 Step 5: Enter OTP');
                    await page.locator('input[placeholder*="OTP"], input[placeholder*="otp"], input[type="text"]').last().fill(otp);
                    
                    // Step 6: Click Verify & Login
                    console.log('📋 Step 6: Click Verify & Login');
                    await page.locator('button:has-text("Verify"), button:has-text("Login"), button[type="submit"]').last().click();
                    await page.waitForTimeout(5000);
                    
                    // Step 7: Check if login successful
                    console.log('📋 Step 7: Check login status');
                    const currentUrl = page.url();
                    console.log(`Current URL: ${currentUrl}`);
                    
                    if (currentUrl.includes('/campus-manager') && !currentUrl.includes('/login')) {
                        console.log('✅ Campus Manager Panel Login successful!');
                        
                        // Check for 403 error
                        const bodyText = await page.locator('body').textContent();
                        if (bodyText.includes('403') || bodyText.includes('Forbidden')) {
                            console.log('❌ Still getting 403 Forbidden error in campus-manager');
                            await page.screenshot({ path: 'campus-manager-403-error.png' });
                        } else {
                            console.log('🎉 CAMPUS MANAGER PANEL WORKING! No 403 error!');
                            await page.screenshot({ path: 'campus-manager-success.png' });
                        }
                        
                    } else {
                        console.log('❌ Campus Manager login failed - still on login page');
                        await page.screenshot({ path: 'campus-manager-login-failed.png' });
                    }
                    
                } else {
                    console.log('❌ OTP not found in notification');
                    await page.screenshot({ path: 'campus-manager-otp-not-found.png' });
                }
                
            } else {
                console.log('❌ No OTP notification found');
                await page.screenshot({ path: 'campus-manager-no-notification.png' });
            }
            
        } else {
            console.log('❌ No phone input found - not OTP login page');
            await page.screenshot({ path: 'campus-manager-no-phone-input.png' });
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        await page.screenshot({ path: 'campus-manager-test-error.png' });
    } finally {
        await browser.close();
    }
}

testCampusManagerPanel().catch(console.error);



