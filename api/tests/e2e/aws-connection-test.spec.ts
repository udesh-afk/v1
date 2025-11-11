import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * AWS Production Connection Diagnostic Test
 * 
 * Quick diagnostic test to verify basic connectivity and authentication
 * Run this FIRST before running full test suites
 * 
 * Usage:
 *   PRODUCTION_URL=https://admin.mapservices.in \
 *   ADMIN_EMAIL=admin@mapservices.in \
 *   ADMIN_PASSWORD=YourPassword \
 *   npx playwright test tests/e2e/aws-connection-test.spec.ts --headed
 */

test.describe('AWS Production Connection Diagnostic', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const baseUrl = (process.env as any).PRODUCTION_URL || 'https://admin.mapservices.in';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adminEmail = (process.env as any).ADMIN_EMAIL || 'admin@mapservices.in';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adminPassword = (process.env as any).ADMIN_PASSWORD;
    const resultsDir = 'test-results/aws-connection-test';
    
    test.beforeAll(() => {
        // Create results directory
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }
    });

    test('Test 1: Can reach login page', async ({ page }) => {
        console.log(`\n🔍 Test 1: Testing connection to ${baseUrl}/admin/login`);
        
        const response = await page.goto(`${baseUrl}/admin/login`, {
            waitUntil: 'networkidle',
            timeout: 30000
        });
        
        const status = response?.status() || 0;
        console.log(`   HTTP Status: ${status}`);
        
        if (status === 200) {
            console.log('   ✅ Login page accessible');
        } else if (status === 403) {
            console.log('   ❌ 403 Forbidden - Check AWS security groups/firewall');
            throw new Error('403 Forbidden - Cannot access login page');
        } else if (status === 500) {
            console.log('   ❌ 500 Server Error - Check AWS application logs');
            throw new Error('500 Server Error - Application error');
        } else {
            console.log(`   ⚠️  Unexpected status: ${status}`);
        }
        
        expect(status).toBe(200);
    });

    test('Test 2: Login form is visible', async ({ page }) => {
        console.log(`\n🔍 Test 2: Checking login form visibility`);
        
        await page.goto(`${baseUrl}/admin/login`, {
            waitUntil: 'networkidle',
            timeout: 30000
        });
        
        // Check for email input
        const emailInput = page.locator('input[type="email"], input[name="email"]').first();
        const emailVisible = await emailInput.isVisible({ timeout: 10000 }).catch(() => false);
        
        // Check for password input
        const passwordInput = page.locator('input[type="password"]').first();
        const passwordVisible = await passwordInput.isVisible({ timeout: 10000 }).catch(() => false);
        
        // Check for submit button
        const submitButton = page.locator('button[type="submit"]').first();
        const submitVisible = await submitButton.isVisible({ timeout: 10000 }).catch(() => false);
        
        console.log(`   Email input visible: ${emailVisible ? '✅' : '❌'}`);
        console.log(`   Password input visible: ${passwordVisible ? '✅' : '❌'}`);
        console.log(`   Submit button visible: ${submitVisible ? '✅' : '❌'}`);
        
        if (!emailVisible || !passwordVisible || !submitVisible) {
            await page.screenshot({ 
                path: path.join(resultsDir, 'login-form-not-visible.png'),
                fullPage: true 
            });
            throw new Error('Login form elements not visible');
        }
        
        console.log('   ✅ Login form is visible and accessible');
        expect(emailVisible && passwordVisible && submitVisible).toBe(true);
    });

    test('Test 3: Attempt login (if credentials provided)', async ({ page }) => {
        if (!adminPassword) {
            console.log('\n⏭️  Test 3: Skipped - ADMIN_PASSWORD not provided');
            test.skip();
            return;
        }
        
        console.log(`\n🔍 Test 3: Attempting login with ${adminEmail}`);
        
        await page.goto(`${baseUrl}/admin/login`, {
            waitUntil: 'networkidle',
            timeout: 30000
        });
        
        // Fill login form
        await page.locator('input[type="email"], input[name="email"]').first().fill(adminEmail);
        await page.locator('input[type="password"]').first().fill(adminPassword);
        
        // Take screenshot before login
        await page.screenshot({ 
            path: path.join(resultsDir, 'before-login.png'),
            fullPage: true 
        });
        
        // Submit login
        await page.locator('button[type="submit"]').first().click();
        
        // Wait for navigation or error
        try {
            await page.waitForURL('**/admin**', { timeout: 15000 });
        } catch (e) {
            // Check if we're still on login page (login failed)
            const currentUrl = page.url();
            if (currentUrl.includes('/login')) {
                // Check for error messages
                const errorSelectors = [
                    '.text-danger',
                    '.fi-alert-danger',
                    '[role="alert"]',
                    '.error',
                    '.alert-danger'
                ];
                
                let errorFound = false;
                for (const selector of errorSelectors) {
                    const errorElement = page.locator(selector).first();
                    if (await errorElement.count() > 0) {
                        const errorText = await errorElement.textContent().catch(() => '');
                        console.log(`   ❌ Login failed: ${errorText}`);
                        errorFound = true;
                        
                        await page.screenshot({ 
                            path: path.join(resultsDir, 'login-failed.png'),
                            fullPage: true 
                        });
                        break;
                    }
                }
                
                if (!errorFound) {
                    console.log('   ❌ Login failed - Still on login page');
                    await page.screenshot({ 
                        path: path.join(resultsDir, 'login-failed-unknown.png'),
                        fullPage: true 
                    });
                }
                
                throw new Error('Login failed - Check credentials and user role');
            }
        }
        
        const currentUrl = page.url();
        console.log(`   Current URL: ${currentUrl}`);
        
        if (currentUrl.includes('/admin') && !currentUrl.includes('/login')) {
            console.log('   ✅ Login successful!');
            
            // Take screenshot after successful login
            await page.screenshot({ 
                path: path.join(resultsDir, 'after-login-success.png'),
                fullPage: true 
            });
            
            // Check for 403/500 errors on dashboard
            const bodyText = await page.textContent('body').catch(() => '') || '';
            if (bodyText.includes('403') || bodyText.includes('Forbidden')) {
                console.log('   ❌ 403 Forbidden after login - User may not have Super Admin role');
                await page.screenshot({ 
                    path: path.join(resultsDir, '403-after-login.png'),
                    fullPage: true 
                });
                throw new Error('403 Forbidden - User may not have Super Admin role');
            }
            
            if (bodyText && (bodyText.includes('500') || bodyText.includes('Server Error'))) {
                console.log('   ❌ 500 Server Error on dashboard');
                await page.screenshot({ 
                    path: path.join(resultsDir, '500-after-login.png'),
                    fullPage: true 
                });
                throw new Error('500 Server Error on dashboard');
            }
            
            expect(currentUrl).toContain('/admin');
            expect(currentUrl).not.toContain('/login');
        } else {
            console.log(`   ❌ Unexpected URL after login: ${currentUrl}`);
            await page.screenshot({ 
                path: path.join(resultsDir, 'unexpected-url.png'),
                fullPage: true 
            });
            throw new Error(`Unexpected URL after login: ${currentUrl}`);
        }
    });

    test('Test 4: Check dashboard accessibility', async ({ page }) => {
        if (!adminPassword) {
            console.log('\n⏭️  Test 4: Skipped - ADMIN_PASSWORD not provided');
            test.skip();
            return;
        }
        
        console.log(`\n🔍 Test 4: Testing dashboard accessibility`);
        
        // Login first
        await page.goto(`${baseUrl}/admin/login`, {
            waitUntil: 'networkidle',
            timeout: 30000
        });
        
        await page.locator('input[type="email"], input[name="email"]').first().fill(adminEmail);
        await page.locator('input[type="password"]').first().fill(adminPassword);
        await page.locator('button[type="submit"]').first().click();
        
        // Wait for login
        await page.waitForURL('**/admin**', { timeout: 15000 });
        
        // Try to access dashboard
        const dashboardUrl = `${baseUrl}/admin`;
        console.log(`   Testing: ${dashboardUrl}`);
        
        const response = await page.goto(dashboardUrl, {
            waitUntil: 'networkidle',
            timeout: 30000
        });
        
        const status = response?.status() || 0;
        console.log(`   HTTP Status: ${status}`);
        
        const currentUrl = page.url();
        const bodyText = await page.textContent('body').catch(() => '') || '';
        
        if (status === 403 || bodyText.includes('403') || bodyText.includes('Forbidden')) {
            console.log('   ❌ 403 Forbidden - User may not have Super Admin role');
            console.log('   💡 Action: Check user roles in database');
            await page.screenshot({ 
                path: path.join(resultsDir, 'dashboard-403.png'),
                fullPage: true 
            });
            throw new Error('403 Forbidden on dashboard');
        }
        
        if (status === 500 || bodyText.includes('500') || bodyText.includes('Server Error')) {
            console.log('   ❌ 500 Server Error on dashboard');
            console.log('   💡 Action: Check Laravel logs on AWS');
            await page.screenshot({ 
                path: path.join(resultsDir, 'dashboard-500.png'),
                fullPage: true 
            });
            throw new Error('500 Server Error on dashboard');
        }
        
        if (status >= 200 && status < 300) {
            console.log('   ✅ Dashboard accessible');
            await page.screenshot({ 
                path: path.join(resultsDir, 'dashboard-success.png'),
                fullPage: true 
            });
        } else {
            console.log(`   ⚠️  Unexpected status: ${status}`);
        }
        
        expect(status).toBeGreaterThanOrEqual(200);
        expect(status).toBeLessThan(300);
    });

    test.afterAll(async () => {
        console.log('\n' + '='.repeat(70));
        console.log('📊 AWS Connection Diagnostic Test Complete');
        console.log('='.repeat(70));
        console.log(`Results saved to: ${resultsDir}/`);
        console.log('\n💡 Next Steps:');
        console.log('   1. Review screenshots in test-results/aws-connection-test/');
        console.log('   2. If login fails, verify admin credentials');
        console.log('   3. If 403 errors, check user has "Super Admin" role');
        console.log('   4. If 500 errors, check Laravel logs on AWS');
        console.log('   5. Run full test suite: npm run test:production');
        console.log('='.repeat(70));
    });
});

