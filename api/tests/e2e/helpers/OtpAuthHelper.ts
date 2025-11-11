/**
 * OTP Authentication Helper for Automated Testing
 * 
 * This helper provides methods to authenticate users via OTP in automated tests.
 * It uses the API to request and retrieve OTP codes, then uses them for login.
 */

import { Page } from '@playwright/test';

export interface LoginResult {
    success: boolean;
    cookies?: any[];
    error?: string;
}

export class OtpAuthHelper {
    private baseUrl: string;
    private tenantCode?: string;
    private automationSecret?: string;

    constructor(baseUrl: string, tenantCode?: string, automationSecret?: string) {
        this.baseUrl = baseUrl.replace(/\/$/, '');
        this.tenantCode = tenantCode;
        this.automationSecret = automationSecret;
    }

    /**
     * Login to Campus Manager using phone + OTP
     * This method handles the full OTP login flow via the Filament UI
     * 
     * Note: Campus Manager is accessed via tenant subdomain, not central admin domain
     * Example: https://stxaviers.mapservices.in/campus-manager/login
     */
    async loginToCampusManager(page: Page, phone: string, tenantSubdomain?: string): Promise<LoginResult> {
        try {
            // Determine the correct URL based on tenant subdomain
            // If tenantSubdomain is provided, use it; otherwise use baseUrl
            let loginUrl: string;
            if (tenantSubdomain) {
                if (tenantSubdomain.includes('://')) {
                    loginUrl = `${tenantSubdomain.replace(/\/$/, '')}/campus-manager/login`;
                } else {
                    loginUrl = `https://${tenantSubdomain}/campus-manager/login`;
                }
            } else {
                loginUrl = `${this.baseUrl.replace(/\/$/, '')}/campus-manager/login`;
            }

            const panelUrl = loginUrl.replace(/\/login$/, '');

            // Automation short-circuit using API context
            if (this.automationSecret && this.tenantCode) {
                console.log(`   🤖 Initiating automation login via SSO`);

                // Use page.request to make the SSO call within the browser context
                // This ensures cookies are set properly
                const ssoResponse = await page.request.post(`${this.baseUrl}/automation/sso`, {
                    headers: {
                        'X-Automation-Secret': this.automationSecret,
                        'X-Tenant-Code': this.tenantCode,
                    },
                    data: {
                        panel: 'campus-manager',
                        tenant: this.tenantCode,
                        identifier: phone,
                    },
                    failOnStatusCode: false,
                });

                console.log(`   📡 SSO response status: ${ssoResponse.status()}`);

                if (!ssoResponse.ok()) {
                    const errorBody = await ssoResponse.text();
                    console.log(`   🚨 SSO failed: ${errorBody.substring(0, 200)}`);
                    throw new Error(`Automation SSO failed with status ${ssoResponse.status()}`);
                }

                // Check if it's a redirect (302) or JSON response
                const contentType = ssoResponse.headers()['content-type'] || '';
                if (contentType.includes('application/json')) {
                    const body = await ssoResponse.json();
                    console.log(`   ✅ SSO successful, user: ${body.user?.name}`);
                }

                // Now navigate to the panel - cookies should be set
                console.log(`   🌐 Navigating to panel: ${panelUrl}`);
                await page.goto(panelUrl, {
                    waitUntil: 'networkidle',
                    timeout: 30000,
                });

                const dashboardUrl = page.url();
                console.log(`   📍 Current URL after navigation: ${dashboardUrl}`);

                // Check if we're on the dashboard or login page
                if (dashboardUrl.includes('/login')) {
                    console.log(`   🚨 Still on login page, authentication may not have persisted`);
                    throw new Error(`Automation login did not persist. Current URL: ${dashboardUrl}`);
                }

                if (!dashboardUrl.includes('/campus-manager')) {
                    console.log(`   🚨 Expected campus-manager in URL but got: ${dashboardUrl}`);
                    throw new Error(`Automation login did not reach panel. Current URL: ${dashboardUrl}`);
                }

                console.log('   ✅ Automation SSO successful, reached panel');

                // Ensure auth cookies captured
                return {
                    success: true,
                    cookies: await page.context().cookies(),
                };
            }

            // Step 1: Navigate to Campus Manager login page (OTP fallback)
            console.log(`   🌐 Navigating to: ${loginUrl}`);
            await page.goto(loginUrl, {
                waitUntil: 'domcontentloaded',
                timeout: 45000
            });

            // Step 2: Enter phone number
            const phoneInput = page.locator('input[wire\\:model*="phone"], input[name="phone"], input[type="tel"]').first();
            await phoneInput.waitFor({ state: 'visible', timeout: 10000 });
            await phoneInput.fill(phone);

            // Step 3: Click "Send OTP" button in the UI (to trigger the form state change and notifications)
            const sendOtpButton = page.locator('button:has-text("Send OTP"), button[type="submit"]').first();
            await sendOtpButton.waitFor({ state: 'visible', timeout: 10000 });

            const responsePromise = page.waitForResponse((response) => {
                return response.url().includes('/auth/send-otp') && response.status() === 200;
            }, { timeout: 20000 }).catch(() => null);

            await sendOtpButton.click();

            // Step 4: Wait for OTP input field to appear
            await page.waitForTimeout(2000); // Allow Livewire to update state

            const otpInput = page.locator('input[wire\\:model*="otp"], input[name="otp"], input[placeholder*="123456" i]').first();
            await otpInput.waitFor({ state: 'visible', timeout: 10000 });

            // Step 5: Wait for the send-otp response (if not already received)
            const sendOtpResponse = await responsePromise;
            if (sendOtpResponse) {
                console.log(`   📬 send-otp response status: ${sendOtpResponse.status()}`);
            } else {
                console.log('   ⚠️  send-otp response not captured');
            }
            if (sendOtpResponse && !sendOtpResponse.ok()) {
                throw new Error(`Send OTP API returned status ${sendOtpResponse.status()}`);
            }

            // Step 6: Determine OTP value
            let otpCode: string | null = null;
            if (sendOtpResponse) {
                try {
                    const body = await sendOtpResponse.clone().json();
                    if (body?.data?.otp) {
                        otpCode = body.data.otp;
                        console.log(`   ✅ OTP retrieved from API response: ${otpCode}`);
                    }
                } catch {
                    // ignore parse issues
                }
            }

            if (!otpCode) {
                console.log('   🔍 Waiting for OTP notification in UI...');
                const notificationLocator = page.locator('.fi-notifications .fi-notification').filter({
                    hasText: /OTP/i,
                }).first();
                await notificationLocator.waitFor({ state: 'visible', timeout: 10000 });

                const notificationBody = await notificationLocator.locator('.fi-notification-body, [data-filament-notification-body]').first().innerText();
                const otpMatch = notificationBody?.match(/OTP(?:\s+code)?(?:\s+is)?[:\s]*(\d{6})/i);

                if (otpMatch) {
                    otpCode = otpMatch[1];
                    console.log(`   ✅ OTP retrieved from notification: ${otpCode}`);
                }
            }

            if (!otpCode) {
                throw new Error('OTP could not be retrieved from API or notification');
            }

            // Step 7: Enter OTP into the input field
            await otpInput.fill(otpCode);

            // Step 7: Click "Verify & Login" button
            const verifyButton = page.locator('button:has-text("Verify"), button:has-text("Login"), button[type="submit"]').first();
            await verifyButton.click();

            // Step 8: Wait for redirect to dashboard
            await page.waitForLoadState('networkidle', { timeout: 15000 });
            await page.waitForTimeout(2000);

            // Step 9: Verify login success
            const currentUrl = page.url();
            if (currentUrl.includes('/campus-manager') && !currentUrl.includes('/login')) {
                console.log(`   ✅ Login successful, redirected to: ${currentUrl}`);
                
                // Get cookies for future requests
                const cookies = await page.context().cookies();
                
                return {
                    success: true,
                    cookies: cookies
                };
            } else {
                throw new Error(`Login failed, still on: ${currentUrl}`);
            }

        } catch (error: any) {
            console.error(`   ❌ Login error: ${error.message}`);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Logout from Campus Manager
     */
    async logout(page: Page): Promise<void> {
        try {
            // Look for user menu or logout button
            const userMenu = page.locator('[data-user-menu], [aria-label*="user" i], button:has-text("Logout")').first();
            if (await userMenu.isVisible()) {
                await userMenu.click();
                await page.waitForTimeout(500);
                
                const logoutButton = page.locator('button:has-text("Logout"), a:has-text("Logout")').first();
                if (await logoutButton.isVisible()) {
                    await logoutButton.click();
                    await page.waitForLoadState('networkidle');
                }
            }
        } catch (error) {
            console.warn('Logout failed or already logged out');
        }
    }
}

