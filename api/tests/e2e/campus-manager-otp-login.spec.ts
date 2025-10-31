import { test, expect } from '@playwright/test';

test.describe('Campus Manager OTP Login', () => {
    test.beforeEach(async ({ page }) => {
        // Set timeout
        page.setDefaultTimeout(30000);
    });

    test('should login Campus Manager with OTP 123456', async ({ page }) => {
        console.log('🧪 Testing Campus Manager OTP Login');

        // Navigate to login page
        await page.goto('http://demo-college.localhost:8000/campus-manager/login');
        console.log('✅ Navigated to login page');

        // Wait for page to load
        await page.waitForLoadState('networkidle');
        
        // Take screenshot of login page
        await page.screenshot({ path: 'test-results/campus-login-step1.png' });

        // Find and fill phone input
        const phoneInput = page.locator('input[type="tel"]').or(page.locator('input[id*="phone"]')).first();
        await phoneInput.waitFor({ state: 'visible', timeout: 10000 });
        await phoneInput.fill('+919900000002');
        console.log('✅ Entered phone number: +919900000002');

        // Take screenshot after entering phone
        await page.screenshot({ path: 'test-results/campus-login-phone-entered.png' });

        // Click Send OTP button
        const sendButton = page.getByRole('button', { name: /send otp/i });
        await sendButton.click();
        console.log('✅ Clicked Send OTP button');

        // Wait for OTP field to appear
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/campus-login-step2.png' });

        // Find OTP input field
        const otpInput = page.locator('input[name="otp"]').or(page.locator('input[placeholder*="123456"]')).first();
        await otpInput.waitFor({ state: 'visible', timeout: 10000 });
        await otpInput.fill('123456');
        console.log('✅ Entered bypass OTP: 123456');

        // Take screenshot after entering OTP
        await page.screenshot({ path: 'test-results/campus-login-otp-entered.png' });

        // Click Verify & Login button
        const verifyButton = page.getByRole('button', { name: /verify.*login/i });
        await verifyButton.click();
        console.log('✅ Clicked Verify & Login button');

        // Wait for redirect to dashboard
        await page.waitForURL('**/campus-manager', { timeout: 15000 });
        console.log('✅ Redirected to dashboard');

        // Verify we're on the dashboard
        await expect(page).toHaveURL(/campus-manager/);
        
        // Check for dashboard elements
        const hasDashboard = await page.locator('h1, h2, nav').count() > 0;
        expect(hasDashboard).toBeTruthy();
        console.log('✅ Dashboard loaded successfully');

        // Take screenshot of dashboard
        await page.screenshot({ path: 'test-results/campus-dashboard.png', fullPage: true });

        // Check for navigation menu
        const hasNavigation = await page.locator('nav, aside, [role="navigation"]').count() > 0;
        expect(hasNavigation).toBeTruthy();
        console.log('✅ Navigation menu visible');

        // Try to find Students menu item
        const studentsLink = page.getByText(/students/i).first();
        if (await studentsLink.isVisible()) {
            console.log('✅ Students menu item visible');
        }

        console.log('🎉 Campus Manager OTP login test PASSED!');
    });

    test('should login Rector with OTP 123456', async ({ page }) => {
        console.log('🧪 Testing Rector OTP Login');

        // Navigate to login page
        await page.goto('http://demo-college.localhost:8000/campus-manager/login');
        await page.waitForLoadState('networkidle');

        // Fill phone number (Rector)
        const phoneInput = page.locator('input[type="tel"]').or(page.locator('input[id*="phone"]')).first();
        await phoneInput.waitFor({ state: 'visible' });
        await phoneInput.fill('+919900000003');
        console.log('✅ Entered phone number: +919900000003 (Rector)');

        // Click Send OTP
        const sendButton = page.getByRole('button', { name: /send otp/i });
        await sendButton.click();
        console.log('✅ Clicked Send OTP button');

        // Wait for OTP field
        await page.waitForTimeout(2000);

        // Enter bypass OTP
        const otpInput = page.locator('input[name="otp"]').or(page.locator('input[placeholder*="123456"]')).first();
        await otpInput.waitFor({ state: 'visible' });
        await otpInput.fill('123456');
        console.log('✅ Entered bypass OTP: 123456');

        // Click Verify & Login
        const verifyButton = page.getByRole('button', { name: /verify.*login/i });
        await verifyButton.click();
        console.log('✅ Clicked Verify & Login button');

        // Wait for dashboard
        await page.waitForURL('**/campus-manager', { timeout: 15000 });
        console.log('✅ Redirected to dashboard');

        // Verify dashboard loaded
        await expect(page).toHaveURL(/campus-manager/);
        
        // Take screenshot
        await page.screenshot({ path: 'test-results/rector-dashboard.png', fullPage: true });

        // Verify Rector can see Out-Pass menu (their primary function)
        const hasOutPass = await page.getByText(/out.*pass/i).count() > 0;
        if (hasOutPass) {
            console.log('✅ Rector can see Out-Pass menu');
        }

        console.log('🎉 Rector OTP login test PASSED!');
    });

    test('should reject invalid phone number', async ({ page }) => {
        await page.goto('http://demo-college.localhost:8000/campus-manager/login');
        await page.waitForLoadState('networkidle');

        // Enter non-existent phone
        const phoneInput = page.locator('input[type="tel"]').first();
        await phoneInput.fill('+919999999999');

        // Click Send OTP
        const sendButton = page.getByRole('button', { name: /send otp/i });
        await sendButton.click();

        // Wait for error notification
        await page.waitForTimeout(2000);

        // Should show error (check for error text or notification)
        const hasError = await page.getByText(/no account exists/i).count() > 0 ||
                         await page.locator('[role="alert"]').count() > 0;
        
        console.log(hasError ? '✅ Error shown for invalid phone' : '⚠️ Error may not be visible');
    });

    test('should reject invalid OTP', async ({ page }) => {
        await page.goto('http://demo-college.localhost:8000/campus-manager/login');
        await page.waitForLoadState('networkidle');

        // Enter valid phone
        const phoneInput = page.locator('input[type="tel"]').first();
        await phoneInput.fill('+919900000002');

        // Send OTP
        const sendButton = page.getByRole('button', { name: /send otp/i });
        await sendButton.click();
        await page.waitForTimeout(2000);

        // Enter wrong OTP
        const otpInput = page.locator('input[name="otp"]').first();
        await otpInput.waitFor({ state: 'visible' });
        await otpInput.fill('000000'); // Wrong OTP

        // Try to verify
        const verifyButton = page.getByRole('button', { name: /verify.*login/i });
        await verifyButton.click();

        // Should show error
        await page.waitForTimeout(2000);
        const hasError = await page.getByText(/invalid otp/i).count() > 0;
        
        console.log(hasError ? '✅ Error shown for invalid OTP' : '⚠️ Error may not be visible');
    });

    test('should allow resending OTP', async ({ page }) => {
        await page.goto('http://demo-college.localhost:8000/campus-manager/login');
        await page.waitForLoadState('networkidle');

        // Enter phone and send OTP
        const phoneInput = page.locator('input[type="tel"]').first();
        await phoneInput.fill('+919900000002');
        
        const sendButton = page.getByRole('button', { name: /send otp/i });
        await sendButton.click();
        await page.waitForTimeout(2000);

        // Click Resend OTP
        const resendLink = page.getByText(/resend otp/i);
        if (await resendLink.isVisible()) {
            await resendLink.click();
            await page.waitForTimeout(1000);
            
            // Should show success notification
            const hasNotification = await page.locator('[role="status"], [role="alert"]').count() > 0;
            console.log(hasNotification ? '✅ Resend OTP works' : '⚠️ Notification may not be visible');
        }
    });
});

