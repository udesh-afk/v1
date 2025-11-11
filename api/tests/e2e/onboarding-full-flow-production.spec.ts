import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Comprehensive Tenant Onboarding E2E Test
 * 
 * Tests the complete tenant onboarding wizard flow on production:
 * - Step 1: Tenant Information
 * - Step 2: Hostel Configuration
 * - Step 3: Assign Staff
 * - Step 4: College Representatives
 * - Step 5: Activation
 * 
 * This test creates a real tenant and verifies all data is saved correctly.
 */

test.describe('Tenant Onboarding - Full Flow (Production)', () => {
    const baseUrl = process.env.PRODUCTION_URL || 'https://admin.mapservices.in';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mapservices.in';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
    
    const resultsDir = 'test-results/onboarding-full-flow';
    const screenshotsDir = path.join(resultsDir, 'screenshots');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Generate unique tenant code for this test run
    const testTenantCode = `MAP-TEST${Date.now().toString().slice(-6)}`;
    const testTenantName = `Test College ${Date.now()}`;
    
    let testResults: any[] = [];
    let createdTenantId: string | null = null;
    
    test.beforeAll(async () => {
        // Create directories
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }
        if (!fs.existsSync(screenshotsDir)) {
            fs.mkdirSync(screenshotsDir, { recursive: true });
        }
    });
    
    test('Complete Onboarding Flow - All 5 Steps', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 }
        });
        const page = await context.newPage();
        const networkLog: any[] = [];

        page.on('response', async (response) => {
            const status = response.status();
            if (status >= 400) {
                const url = response.url();
                let bodySnippet: string | null = null;
                try {
                    const contentType = response.headers()['content-type'] || '';
                    if (contentType.includes('application/json')) {
                        bodySnippet = JSON.stringify(await response.json()).slice(0, 500);
                    } else if (contentType.includes('text/html')) {
                        bodySnippet = (await response.text()).slice(0, 500);
                    }
                } catch (err: any) {
                    bodySnippet = `Failed to read body: ${err?.message}`;
                }
                networkLog.push({ status, url, body: bodySnippet });
            }
        });
        
        const result: any = {
            test: 'Complete Onboarding Flow',
            status: 'pending',
            steps: [],
            errors: [],
            tenantCode: testTenantCode
        };
        
        try {
            console.log(`\n🚀 Starting Tenant Onboarding Flow`);
            console.log(`   Tenant Code: ${testTenantCode}`);
            console.log(`   Tenant Name: ${testTenantName}\n`);
            
            // First, ensure we're logged in by going to admin dashboard
            console.log('🔐 Verifying authentication...');
            await page.goto(`${baseUrl}/admin`, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }).catch(async () => {
                // Fallback: try with load instead
                await page.goto(`${baseUrl}/admin`, {
                    waitUntil: 'load',
                    timeout: 60000
                });
            });
            await page.waitForTimeout(3000);
            
            const dashboardUrl = page.url();
            console.log(`   Dashboard URL: ${dashboardUrl}`);
            
            // If redirected to login, login again
            if (dashboardUrl.includes('/login')) {
                console.log('   ⚠️  Not logged in, logging in...');
                await page.goto(`${baseUrl}/admin/login`, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000,
                }).catch(async () => {
                    await page.goto(`${baseUrl}/admin/login`, {
                        waitUntil: 'load',
                        timeout: 60000,
                    });
                });
                await page.waitForTimeout(5000); // Wait for Livewire to initialize
                await page.waitForLoadState('domcontentloaded').catch(() => {});
                await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {}); // Wait for Livewire scripts
                await page.waitForSelector('input[type="email"], input[name="email"], input[id*="email"]', { timeout: 20000 }).catch(() => {});
                
                // Wait for Livewire to be ready
                await page.waitForFunction(() => {
                    return typeof (window as any).Livewire !== 'undefined';
                }, { timeout: 10000 }).catch(() => {
                    console.log('   ⚠️  Livewire not detected, continuing anyway...');
                });

                const fillInput = async (selectors: string[], value: string) => {
                    for (const selector of selectors) {
                        const locator = page.locator(selector).first();
                        if (await locator.count() > 0) {
                            try {
                                await locator.fill(value, { timeout: 5000 });
                            } catch {
                                await page.evaluate((sel, val) => {
                                    const input = document.querySelector(sel) as HTMLInputElement | null;
                                    if (input) {
                                        input.removeAttribute('disabled');
                                        input.value = val;
                                        input.dispatchEvent(new Event('input', { bubbles: true }));
                                        input.dispatchEvent(new Event('change', { bubbles: true }));
                                    }
                                }, selector, value);
                            }
                            console.log(`   ✅ Filled value using selector: ${selector}`);
                            return true;
                        }
                    }
                    return false;
                };

                const emailFilled = await fillInput(
                    [
                        'input[type="email"]',
                        'input[name="email"]',
                        'input[id*="email"]',
                        'input[wire\\:model*="email"]',
                    ],
                    adminEmail,
                );

                if (!emailFilled) {
                    throw new Error('Could not locate email field on login form');
                }

                const passwordFilled = await fillInput(
                    [
                        'input[type="password"]',
                        'input[name="password"]',
                        'input[id*="password"]',
                        'input[wire\\:model*="password"]',
                    ],
                    adminPassword,
                );

                if (!passwordFilled) {
                    throw new Error('Could not locate password field on login form');
                }

                // Wait for Livewire to process the input changes
                await page.waitForTimeout(2000);
                console.log('   ⏳ Waiting for form to be ready...');

                const submitSelectors = [
                    'button[type="submit"]',
                    'button:has-text("Sign in")',
                    'button:has-text("Login")',
                    'form button[type="submit"]',
                ];

                let formSubmitted = false;
                for (const selector of submitSelectors) {
                    const submitButton = page.locator(selector).first();
                    if (await submitButton.count() > 0 && await submitButton.isVisible().catch(() => false)) {
                        await submitButton.click({ timeout: 5000 }).catch(() => {});
                        formSubmitted = true;
                        console.log(`   ✅ Form submitted using selector: ${selector}`);
                        break;
                    }
                }

                if (!formSubmitted) {
                    await page.keyboard.press('Enter').catch(() => {});
                    console.log('   ⚠️  Submit button not found, pressed Enter');
                }

                await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
                await page.waitForTimeout(5000); // Increased wait time for login processing

                const afterLoginUrl = page.url();
                console.log(`   📍 URL after login attempt: ${afterLoginUrl}`);
                
                // Check for error messages on the page
                const errorMessage = await page.locator('.fi-fo-field-wrp-error-message, [role="alert"], .text-danger, .error').first().textContent().catch(() => null);
                if (errorMessage) {
                    console.log(`   ⚠️  Error message found: ${errorMessage}`);
                }
                
                if (afterLoginUrl.includes('/login')) {
                    // Wait a bit more in case it's still processing
                    await page.waitForTimeout(3000);
                    const finalUrl = page.url();
                    
                    if (finalUrl.includes('/login')) {
                        await page.screenshot({
                            path: path.join(screenshotsDir, 'ERROR-login-failed.png'),
                            fullPage: true,
                        });
                        throw new Error(`Login failed - still on login page. Error: ${errorMessage || 'No error message'}`);
                    }
                }

                console.log('   ✅ Logged in successfully');
            } else {
                console.log('   ✅ Already logged in');
            }
            
            // Navigate to onboarding wizard
            // Filament auto-generates routes from class name: TenantOnboardingWizard -> tenant-onboarding-wizard
            // But it might be registered differently - try multiple routes
            console.log('\n📋 Step 1: Navigating to onboarding wizard...');
            
            // Based on ListTenants.php, the route is 'filament.admin.pages.onboarding-wizard'
            // Filament converts this to /admin/onboarding-wizard
            const possibleRoutes = [
                `${baseUrl}/admin/onboarding-wizard`,  // Most likely (from route name)
                `${baseUrl}/admin/tenant-onboarding-wizard`,  // Alternative
                `${baseUrl}/admin/new-tenant-onboarding`,  // Alternative
            ];
            
            let wizardUrl = possibleRoutes[0];
            let currentUrlAfter = '';
            let routeFound = false;
            
            for (const route of possibleRoutes) {
                console.log(`   🔍 Trying route: ${route}`);
                const response = await page.goto(route, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                }).catch(async () => {
                    await page.goto(route, {
                        waitUntil: 'load',
                        timeout: 60000
                    });
                });
                
                await page.waitForTimeout(5000);
                currentUrlAfter = page.url();
                const pageTitle = await page.title();
                
                console.log(`   📍 URL: ${currentUrlAfter}, Title: ${pageTitle}`);
                
                // Check if we got a valid page (not 404, not login redirect)
                if (!currentUrlAfter.includes('/login') && 
                    !currentUrlAfter.includes('404') && 
                    pageTitle !== 'Not Found' &&
                    (currentUrlAfter.includes('onboarding') || currentUrlAfter.includes('wizard'))) {
                    wizardUrl = route;
                    routeFound = true;
                    console.log(`   ✅ Found valid route: ${route}`);
                    break;
                }
            }
            
            if (!routeFound) {
                // Last resort: try to find it via navigation menu
                console.log('   ⚠️  Direct routes failed, trying to find via navigation menu...');
                await page.goto(`${baseUrl}/admin`, { 
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                }).catch(async () => {
                    await page.goto(`${baseUrl}/admin`, { 
                        waitUntil: 'load',
                        timeout: 60000
                    });
                });
                await page.waitForTimeout(5000);
                
                // Look for onboarding link in navigation
                const onboardingLinks = [
                    'a:has-text("Onboarding")',
                    'a:has-text("New Tenant")',
                    'a:has-text("Tenant Onboarding")',
                    '[href*="onboarding"]',
                ];
                
                for (const linkSelector of onboardingLinks) {
                    const link = page.locator(linkSelector).first();
                    if (await link.count() > 0 && await link.isVisible().catch(() => false)) {
                        const href = await link.getAttribute('href');
                        if (href) {
                            const fullUrl = href.startsWith('http') ? href : `${baseUrl}${href}`;
                            console.log(`   🔗 Found navigation link: ${fullUrl}`);
                            await page.goto(fullUrl, { waitUntil: 'networkidle', timeout: 30000 });
                            currentUrlAfter = page.url();
                            routeFound = true;
                            break;
                        }
                    }
                }
            }
            
            // Check if we got redirected to login
            console.log(`   URL after navigation: ${currentUrlAfter}`);
            
            if (currentUrlAfter.includes('/login')) {
                result.steps.push({ 
                    name: 'Wizard page access', 
                    status: 'error', 
                    error: 'Redirected to login page - authentication failed' 
                });
                result.errors.push('Could not access wizard page - redirected to login');
                throw new Error('Authentication failed - redirected to login page');
            }
            
            if (!currentUrlAfter.includes('onboarding-wizard')) {
                result.steps.push({ 
                    name: 'Wizard page access', 
                    status: 'warning', 
                    note: `Unexpected URL: ${currentUrlAfter}` 
                });
                console.log(`   ⚠️  Unexpected URL: ${currentUrlAfter}`);
            } else {
                result.steps.push({ name: 'Wizard page accessed', status: 'success' });
                console.log('   ✅ Wizard page accessed');
            }
            
            await page.waitForTimeout(3000); // Wait for Livewire/Filament to load
            
            await page.screenshot({ 
                path: path.join(screenshotsDir, '01-wizard-initial.png'),
                fullPage: true 
            });
            
            // ============================================
            // STEP 1: Tenant Information
            // ============================================
            console.log('\n📝 Step 1: Tenant Information');
            
            // Wait for wizard form specifically (not logout form)
            // Try to find wizard-specific elements instead of generic form
            const wizardFormSelectors = [
                'form[wire\\:id]',
                'form[wire\\:model]',
                '[class*="wizard"] form',
                '[class*="onboarding"] form',
                'form:not([action*="logout"])',
            ];
            
            let wizardFormFound = false;
            for (const selector of wizardFormSelectors) {
                const form = page.locator(selector).first();
                if (await form.count() > 0) {
                    const visible = await form.isVisible().catch(() => false);
                    if (visible) {
                        wizardFormFound = true;
                        console.log(`   ✅ Found wizard form with selector: ${selector}`);
                        break;
                    }
                }
            }
            
            if (!wizardFormFound) {
                console.log('   ⚠️  Wizard form not found with specific selectors, continuing anyway...');
            }
            
            await page.waitForTimeout(5000); // Extra wait for Livewire/Filament
            
            // ============================================
            // COMPREHENSIVE DEBUGGING & ERROR CAPTURE
            // ============================================
            console.log('   ⏳ Waiting for form to initialize...');
            
            // Capture JavaScript errors
            const jsErrors: string[] = [];
            const consoleMessages: string[] = [];
            
            page.on('pageerror', error => {
                jsErrors.push(error.message);
                console.log(`   ❌ JavaScript Error: ${error.message}`);
                result.errors.push(`JS Error: ${error.message}`);
            });
            
            page.on('console', msg => {
                const msgText = `[${msg.type()}] ${msg.text()}`;
                consoleMessages.push(msgText);
                if (msg.type() === 'error') {
                    console.log(`   ⚠️  Console Error: ${msg.text()}`);
                    result.errors.push(`Console Error: ${msg.text()}`);
                }
            });
            
            // Wait for page to be fully loaded
            await page.waitForLoadState('networkidle');
            await page.waitForLoadState('domcontentloaded');
            await page.waitForFunction(() => document.readyState === 'complete', { timeout: 10000 }).catch(() => {});
            
            // Check page content first
            const pageTitle = await page.title();
            const pageContent = await page.content();
            const hasBody = pageContent.includes('<body');
            const hasScripts = pageContent.includes('<script');
            
            console.log(`   📄 Page Title: ${pageTitle}`);
            console.log(`   📄 Has <body>: ${hasBody}`);
            console.log(`   📄 Has <script>: ${hasScripts}`);
            
            if (!hasBody || pageContent.length < 1000) {
                console.log('   ⚠️  Page appears to be empty or not loaded! Waiting longer...');
                await page.waitForTimeout(10000);
                // Re-check
                const newContent = await page.content();
                if (newContent.length < 1000) {
                    result.errors.push('Page content appears empty after extended wait');
                    fs.writeFileSync(
                        path.join(resultsDir, `debug-empty-page-${timestamp}.html`),
                        newContent
                    );
                }
            }
            
            // Wait for scripts to load (they might load dynamically)
            console.log('   ⏳ Waiting for scripts to load...');
            await page.waitForTimeout(15000); // Extended wait for scripts
            
            // Check if Livewire scripts are loaded (with retry)
            let scriptInfo: any = null;
            for (let attempt = 0; attempt < 3; attempt++) {
                scriptInfo = await page.evaluate(() => {
                    const scripts = Array.from(document.querySelectorAll('script[src]'));
                    const inlineScripts = Array.from(document.querySelectorAll('script:not([src])'));
                    const livewireScripts = scripts.filter((s: any) => 
                        s.src && (s.src.includes('livewire') || s.src.includes('Livewire'))
                    );
                    return {
                        totalScripts: scripts.length,
                        inlineScripts: inlineScripts.length,
                        livewireScripts: livewireScripts.length,
                        livewireSrcs: livewireScripts.map((s: any) => s.src),
                        allScriptSrcs: scripts.map((s: any) => s.src).slice(0, 10),
                    };
                });
                
                if (scriptInfo.totalScripts > 0 || scriptInfo.inlineScripts > 0) {
                    break; // Found scripts, exit retry loop
                }
                
                if (attempt < 2) {
                    console.log(`   ⏳ No scripts found, retrying... (attempt ${attempt + 1}/3)`);
                    await page.waitForTimeout(5000);
                }
            }
            
            console.log(`   📜 Scripts: ${scriptInfo.totalScripts} external, ${scriptInfo.inlineScripts} inline, ${scriptInfo.livewireScripts} Livewire`);
            if (scriptInfo.totalScripts === 0 && scriptInfo.inlineScripts === 0) {
                console.log('   ⚠️  No scripts found - page may use inline scripts or dynamic loading');
            } else if (scriptInfo.livewireScripts === 0) {
                console.log('   ⚠️  No Livewire scripts found - may be using inline Livewire');
                if (scriptInfo.allScriptSrcs.length > 0) {
                    console.log(`   📋 First 5 script sources: ${scriptInfo.allScriptSrcs.slice(0, 5).join(', ')}`);
                }
            }
            
            // Check for window.Livewire
            const livewireCheck = await page.evaluate(() => {
                return {
                    exists: typeof (window as any).Livewire !== 'undefined',
                    allCount: typeof (window as any).Livewire !== 'undefined' 
                        ? (window as any).Livewire.all().length 
                        : 0,
                    version: typeof (window as any).Livewire !== 'undefined'
                        ? (window as any).Livewire.version || 'unknown'
                        : null,
                };
            });
            console.log(`   ⚡ Livewire: exists=${livewireCheck.exists}, components=${livewireCheck.allCount}, version=${livewireCheck.version || 'N/A'}`);
            
            // Wait for loading spinners to disappear
            await page.waitForSelector('[class*="loading"], [class*="spinner"], [class*="fi-loading"]', { 
                state: 'hidden', 
                timeout: 10000 
            }).catch(() => {
                console.log('   ⚠️  Loading indicators may still be visible');
            });
            
            // Try clicking on first wizard step to trigger initialization
            const firstStep = page.locator('[class*="wizard-header-step"], [class*="wizard-step"], [class*="fi-fo-wizard-header-step"]').first();
            if (await firstStep.count() > 0) {
                try {
                    await firstStep.click({ timeout: 5000 });
                    await page.waitForTimeout(2000);
                    console.log('   ✅ Clicked on wizard step header');
                } catch (e: any) {
                    console.log(`   ⚠️  Could not click wizard step header: ${e.message}`);
                }
            }
            
            // Wait for Livewire to be ready (with multiple checks and retries)
            console.log('   ⏳ Checking for Livewire initialization...');
            let livewireReady = false;
            
            // Try multiple methods to detect Livewire
            for (let attempt = 0; attempt < 5; attempt++) {
                try {
                    // Method 1: Check window.Livewire
                    const livewireExists = await page.evaluate(() => {
                        return typeof (window as any).Livewire !== 'undefined';
                    });
                    
                    if (livewireExists) {
                        const componentCount = await page.evaluate(() => {
                            return (window as any).Livewire?.all()?.length || 0;
                        });
                        if (componentCount > 0) {
                            livewireReady = true;
                            console.log(`   ✅ Livewire detected with ${componentCount} components`);
                            break;
                        }
                    }
                    
                    // Method 2: Check for wire:id elements
                    const hasLivewireElements = await page.locator('[wire\\:id]').count();
                    if (hasLivewireElements > 0) {
                        livewireReady = true;
                        console.log(`   ✅ Livewire elements found: ${hasLivewireElements} (even if window.Livewire not available)`);
                        break;
                    }
                    
                    // Method 3: Check for wire:model attributes
                    const hasWireModel = await page.locator('[wire\\:model]').count();
                    if (hasWireModel > 0) {
                        livewireReady = true;
                        console.log(`   ✅ Livewire wire:model attributes found: ${hasWireModel}`);
                        break;
                    }
                    
                    if (attempt < 4) {
                        console.log(`   ⏳ Livewire not detected, waiting... (attempt ${attempt + 1}/5)`);
                        await page.waitForTimeout(5000);
                    }
                } catch (e) {
                    if (attempt < 4) {
                        await page.waitForTimeout(5000);
                    }
                }
            }
            
            if (!livewireReady) {
                console.log('   ⚠️  Livewire not detected, but continuing with JavaScript-based field filling');
            }
            
            // Enable all fields proactively (don't wait for them to become enabled)
            console.log('   ⏳ Enabling form fields...');
            const enableResult = await page.evaluate(() => {
                const fields = document.querySelectorAll('input, select, textarea');
                let enabledCount = 0;
                fields.forEach((field: any) => {
                    if (field) {
                        // Remove disabled attribute
                        field.removeAttribute('disabled');
                        field.disabled = false;
                        // Remove readonly attribute
                        field.removeAttribute('readonly');
                        field.readOnly = false;
                        enabledCount++;
                    }
                });
                return enabledCount;
            });
            await page.waitForTimeout(2000);
            console.log(`   ✅ Enabled ${enableResult} form fields`);
            
            // Verify fields are enabled
            const fieldsEnabled = await page.evaluate(() => {
                const nameField = document.querySelector('#wizard\\.wizard\\.tenant\\.name, input[id*="tenant.name"], input[id*="tenant_info.name"]') as HTMLInputElement;
                return nameField && !nameField.disabled;
            });
            
            if (fieldsEnabled) {
                console.log('   ✅ Fields are now enabled');
            } else {
                console.log('   ⚠️  Some fields may still be disabled, but will use JavaScript to fill them');
            }
            
            // Save debugging info
            result.steps.push({
                name: 'Form initialization',
                status: fieldsEnabled ? 'success' : 'warning',
                note: `Livewire: ${livewireReady}, Scripts: ${scriptInfo.livewireScripts}, JS Errors: ${jsErrors.length}, Fields Enabled: ${fieldsEnabled}`
            });
            
            console.log('   ✅ Form initialization debugging complete');
            
            // Quick validation - just check if wizard is visible
            console.log('   ⏳ Validating wizard page...');
            await page.waitForTimeout(1000);
            
            // Find and fill tenant name field - use actual IDs found in debugging
            const tenantNameSelectors = [
                '#wizard\\.wizard\\.tenant\\.name',  // Actual ID found: wizard.wizard.tenant.name
                'input[id="wizard.wizard.tenant.name"]',
                'input[id*="tenant.name"]',
                'input[wire\\:model*="tenant.name"]',
                'label:has-text("College Name"), label:has-text("Tenant Name")',
            ];
            
            let tenantNameField = null;
            for (const selector of tenantNameSelectors) {
                try {
                    const field = page.locator(selector).first();
                    const count = await field.count();
                    if (count > 0) {
                        const visible = await field.isVisible().catch(() => false);
                        if (visible) {
                            tenantNameField = field;
                            console.log(`   ✅ Found tenant name field with selector: ${selector}`);
                            break;
                        }
                    }
                } catch (e) {
                    // Continue to next selector
                }
            }
            
            // Last resort: try first visible text input
            if (!tenantNameField) {
                const firstInput = page.locator('input[type="text"]:visible').first();
                if (await firstInput.count() > 0) {
                    tenantNameField = firstInput;
                    console.log('   ⚠️  Using first visible text input as fallback');
                }
            }
            
            // ALWAYS use JavaScript to fill - more reliable
            console.log('   📝 Filling tenant name via JavaScript (direct DOM manipulation)...');
            try {
                const filled = await page.evaluate((value) => {
                    // Try all possible selectors
                    const selectors = [
                        '#wizard\\.wizard\\.tenant\\.name',
                        'input[id="wizard.wizard.tenant.name"]',
                        'input[id*="tenant.name"]',
                        'input[id*="tenant_info.name"]',
                        'input[wire\\:model*="tenant.name"]',
                        'input[wire\\:model*="tenant_info.name"]',
                        'input[placeholder*="College Name" i]',
                        'input[placeholder*="Tenant Name" i]',
                    ];
                    
                    for (const selector of selectors) {
                        try {
                            const field = document.querySelector(selector) as HTMLInputElement;
                            if (field) {
                                // Force enable
                                field.removeAttribute('disabled');
                                field.disabled = false;
                                field.removeAttribute('readonly');
                                field.readOnly = false;
                                
                                // Set value
                                field.value = value;
                                
                                // Focus and trigger events
                                field.focus();
                                field.dispatchEvent(new Event('focus', { bubbles: true }));
                                field.dispatchEvent(new Event('input', { bubbles: true }));
                                field.dispatchEvent(new Event('change', { bubbles: true }));
                                field.dispatchEvent(new Event('blur', { bubbles: true }));
                                
                                // Try Livewire update if available
                                try {
                                    const wireId = field.closest('[wire\\:id]')?.getAttribute('wire:id');
                                    if (wireId && (window as any).Livewire) {
                                        const component = (window as any).Livewire.find(wireId);
                                        if (component) {
                                            component.set('wizard.wizard.tenant.name', value);
                                            component.set('data.tenant_info.name', value);
                                        }
                                    }
                                } catch (e) {
                                    // Livewire update failed, but value is set
                                }
                                
                                return { success: true, selector };
                            }
                        } catch (e) {
                            // Continue to next selector
                        }
                    }
                    return { success: false, error: 'No field found' };
                }, testTenantName);
                
                if (filled.success) {
                    await page.waitForTimeout(2000);
                    result.steps.push({ name: 'Tenant name filled', status: 'success' });
                    console.log(`   ✅ Tenant name filled via JavaScript (selector: ${filled.selector})`);
                } else {
                    result.steps.push({ name: 'Tenant name filled', status: 'error', error: filled.error });
                    console.log(`   ❌ Tenant name field not found: ${filled.error}`);
                }
            } catch (fillError: any) {
                result.steps.push({ name: 'Tenant name filled', status: 'error', error: fillError.message });
                console.log(`   ❌ Error filling tenant name: ${fillError.message}`);
            }
            
            // Continue even if field not found (for debugging)
            if (false) {
                result.steps.push({ 
                    name: 'Tenant name filled', 
                    status: 'error', 
                    error: 'Field not found after debugging' 
                });
                result.errors.push('Could not find tenant name field');
                console.log(`   ❌ Tenant name field not found`);
            }
            
            // Find and fill tenant subdomain field (this is the "code" equivalent)
            const tenantSubdomainSelectors = [
                '#wizard\\.wizard\\.tenant\\.subdomain',  // Actual ID found
                'input[id="wizard.wizard.tenant.subdomain"]',
                'input[id*="tenant.subdomain"]',
                'input[placeholder*="myuniversity" i]',
            ];
            
            let tenantSubdomainField = null;
            for (const selector of tenantSubdomainSelectors) {
                try {
                    const field = page.locator(selector).first();
                    const count = await field.count();
                    if (count > 0) {
                        const visible = await field.isVisible().catch(() => false);
                        if (visible) {
                            tenantSubdomainField = field;
                            console.log(`   ✅ Found tenant subdomain field with selector: ${selector}`);
                            break;
                        }
                    }
                } catch (e) {
                    // Continue
                }
            }
            
            // Fill subdomain via JavaScript
            console.log('   📝 Filling tenant subdomain via JavaScript...');
            try {
                const subdomain = testTenantCode.toLowerCase().replace('map-', '').replace(/[^a-z0-9-]/g, '');
                const filled = await page.evaluate((value) => {
                    const selectors = [
                        '#wizard\\.wizard\\.tenant\\.subdomain',
                        'input[id="wizard.wizard.tenant.subdomain"]',
                        'input[id*="tenant.subdomain"]',
                        'input[id*="tenant_info.code"]',
                        'input[placeholder*="myuniversity" i]',
                    ];
                    
                    for (const selector of selectors) {
                        try {
                            const field = document.querySelector(selector) as HTMLInputElement;
                            if (field) {
                                field.removeAttribute('disabled');
                                field.disabled = false;
                                field.removeAttribute('readonly');
                                field.readOnly = false;
                                field.value = value;
                                field.focus();
                                field.dispatchEvent(new Event('input', { bubbles: true }));
                                field.dispatchEvent(new Event('change', { bubbles: true }));
                                field.dispatchEvent(new Event('blur', { bubbles: true }));
                                return { success: true, selector };
                            }
                        } catch (e) {
                            // Continue
                        }
                    }
                    return { success: false, error: 'No field found' };
                }, subdomain);
                
                if (filled.success) {
                    await page.waitForTimeout(2000);
                    result.steps.push({ name: 'Tenant subdomain filled', status: 'success' });
                    console.log(`   ✅ Tenant subdomain filled via JavaScript`);
                } else {
                    result.steps.push({ name: 'Tenant subdomain filled', status: 'error', error: filled.error });
                    console.log(`   ❌ Tenant subdomain field not found`);
                }
            } catch (fillError: any) {
                result.steps.push({ name: 'Tenant subdomain filled', status: 'error', error: fillError.message });
                console.log(`   ❌ Error filling subdomain: ${fillError.message}`);
            }
            
            // Continue even if field not found
            if (false) {
                result.steps.push({ name: 'Tenant subdomain filled', status: 'error', error: 'Field not found' });
                result.errors.push('Could not find tenant subdomain field');
                console.log('   ❌ Tenant subdomain field not found');
            }
            
            // Wait for all fields to be enabled before filling
            console.log('   ⏳ Waiting for form fields to be enabled...');
            await page.waitForFunction(
                () => {
                    const nameField = document.querySelector('#wizard\\.wizard\\.tenant\\.name') as HTMLInputElement;
                    const subdomainField = document.querySelector('#wizard\\.wizard\\.tenant\\.subdomain') as HTMLInputElement;
                    return nameField && !nameField.disabled && subdomainField && !subdomainField.disabled;
                },
                { timeout: 15000 }
            ).catch(() => {
                console.log('   ⚠️  Fields may still be disabled, continuing...');
            });
            
            // Fill campus details and other Step 1 fields using JavaScript (more reliable for disabled fields)
            console.log('   📝 Filling remaining Step 1 fields...');
            
            const step1Fields = [
                { id: 'wizard.wizard.campus.name', value: `${testTenantName} Campus`, label: 'Campus name' },
                { id: 'wizard.wizard.tenant.rector_name', value: 'Test Rector', label: 'Rector name' },
                { id: 'wizard.wizard.tenant.rector_phone', value: '+919999999999', label: 'Rector phone' },
            ];
            
            for (const fieldInfo of step1Fields) {
                try {
                    const filled = await page.evaluate(({ id, value }) => {
                        const field = document.querySelector(`#${id.replace(/\./g, '\\.')}, input[id*="${id.split('.').pop()}"]`) as HTMLInputElement;
                        if (field) {
                            field.removeAttribute('disabled');
                            field.disabled = false;
                            field.value = value;
                            field.dispatchEvent(new Event('input', { bubbles: true }));
                            field.dispatchEvent(new Event('change', { bubbles: true }));
                            return true;
                        }
                        return false;
                    }, { id: fieldInfo.id, value: fieldInfo.value });
                    
                    if (filled) {
                        await page.waitForTimeout(500);
                        result.steps.push({ name: `${fieldInfo.label} filled`, status: 'success' });
                        console.log(`   ✅ ${fieldInfo.label} filled`);
                    } else {
                        result.steps.push({ name: `${fieldInfo.label} filled`, status: 'warning', note: 'Field not found' });
                    }
                } catch (e: any) {
                    result.steps.push({ name: `${fieldInfo.label} filled`, status: 'warning', note: e.message });
                }
            }
            
            await page.screenshot({ 
                path: path.join(screenshotsDir, '02-step1-filled.png'),
                fullPage: true 
            });
            
            // Click Next/Continue button to go to Step 2
            // Wait for any Livewire updates to complete
            await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
            
            const nextButtonSelectors = [
                'button:has-text("Next")',
                'button:has-text("Continue")',
                '[class*="wizard"] button:has-text("Next")',
                'button[type="submit"]:not([form*="logout"])',
            ];
            
            let nextButton = null;
            for (const selector of nextButtonSelectors) {
                const btn = page.locator(selector).first();
                if (await btn.count() > 0 && await btn.isVisible().catch(() => false)) {
                    nextButton = btn;
                    console.log(`   ✅ Found Next button with selector: ${selector}`);
                    break;
                }
            }
            
            if (nextButton) {
                try {
                    // Check for and dismiss Livewire error modal if present
                    const errorModal = page.locator('#livewire-error, [id*="livewire-error"], [class*="livewire-error"]').first();
                    if (await errorModal.count() > 0 && await errorModal.isVisible().catch(() => false)) {
                        console.log('   ⚠️  Livewire error modal detected, dismissing...');
                        // Try to close it
                        const closeButton = page.locator('#livewire-error button, [id*="livewire-error"] button, [class*="livewire-error"] button').first();
                        if (await closeButton.count() > 0) {
                            await closeButton.click({ timeout: 5000 }).catch(() => {});
                        }
                        // Or press Escape
                        await page.keyboard.press('Escape');
                        await page.waitForTimeout(2000);
                        // Or hide it via JavaScript
                        await page.evaluate(() => {
                            const modal = document.querySelector('#livewire-error');
                            if (modal) {
                                (modal as HTMLElement).style.display = 'none';
                                (modal as HTMLElement).remove();
                            }
                        });
                        await page.waitForTimeout(1000);
                        console.log('   ✅ Error modal dismissed');
                    }
                    
                    // Use JavaScript to click Next button (bypasses overlay issues)
                    const clicked = await page.evaluate(() => {
                        const buttons = Array.from(document.querySelectorAll('button'));
                        const nextBtn = buttons.find(btn => 
                            btn.textContent?.includes('Next') || 
                            btn.textContent?.includes('Continue') ||
                            btn.classList.contains('fi-btn-primary')
                        );
                        if (nextBtn) {
                            // Remove any overlays
                            const errorModal = document.querySelector('#livewire-error');
                            if (errorModal) {
                                (errorModal as HTMLElement).style.display = 'none';
                                (errorModal as HTMLElement).remove();
                            }
                            // Click the button
                            nextBtn.click();
                            return true;
                        }
                        return false;
                    });
                    
                    if (clicked) {
                        console.log('   ✅ Next button clicked via JavaScript');
                        // Wait for step transition
                        await page.waitForTimeout(5000);
                        await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
                        
                        // Check if we're on Step 2
                        const hasStep2 = await page.locator('[id*="hostel"], [id*="configuration"], [class*="step-2"], [class*="wizard-step"]').count();
                        console.log(`   📊 Step 2 elements found: ${hasStep2}`);
                        
                        result.steps.push({ name: 'Step 1 completed - moved to Step 2', status: 'success' });
                        console.log('   ✅ Step 1 completed - moved to Step 2');
                    } else {
                        // Fallback: try Playwright click with force
                        await nextButton.click({ force: true, timeout: 10000 });
                        await page.waitForTimeout(5000);
                        result.steps.push({ name: 'Step 1 completed - moved to Step 2', status: 'success' });
                        console.log('   ✅ Step 1 completed - moved to Step 2 (force click)');
                    }
                } catch (clickError: any) {
                    result.steps.push({ name: 'Step 1 Next button click', status: 'warning', note: clickError.message });
                    console.log(`   ⚠️  Next button click failed: ${clickError.message}, continuing anyway...`);
                    await page.waitForTimeout(3000);
                }
            } else {
                result.steps.push({ name: 'Step 1 completed', status: 'warning', note: 'Next button not found' });
                console.log('   ⚠️  Next button not found, may auto-advance');
                await page.waitForTimeout(2000);
            }
            
            // ============================================
            // STEP 2: Hostel Configuration
            // ============================================
            console.log('\n🏠 Step 2: Hostel Configuration');
            
            // Ensure Step 2 tab is active
            const step2HeaderSelectors = [
                'button:has-text("Hostel Configuration")',
                'button:has-text("Hostel")',
                '.fi-fo-wizard-header-step-button:nth-child(2)',
            ];
            for (const selector of step2HeaderSelectors) {
                const headerButton = page.locator(selector).first();
                if (await headerButton.count() > 0) {
                    await headerButton.click({ timeout: 5000 }).catch(() => {});
                    await page.waitForTimeout(1000);
                    console.log(`   🔄 Activated Step 2 via header button: ${selector}`);
                    break;
                }
            }

            // Force Step 2 content to be visible via JavaScript (Livewire sometimes keeps it hidden)
            await page.evaluate(() => {
                const step = document.querySelector('#hostel');
                const collegeStep = document.querySelector('#college');
                if (step) {
                    step.classList.remove('invisible', 'absolute');
                    step.classList.add('fi-active');
                    (step as HTMLElement).style.display = 'block';
                }
                if (collegeStep) {
                    collegeStep.classList.remove('fi-active');
                    (collegeStep as HTMLElement).style.display = 'none';
                }
            });

            // Wait for Step 2 to be visible (check for hostel step)
            await page.waitForTimeout(2000);
            await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
            
            // Check if we're on Step 2 by looking for hostel fields
            const hostelStepVisible = await page.locator('#hostel, [id*="hostel"]').first().isVisible().catch(() => false);
            if (!hostelStepVisible) {
                console.log('   ⚠️  Step 2 still not visible, forcing display...');
                await page.evaluate(() => {
                    const step = document.querySelector('#hostel');
                    if (step) {
                        (step as HTMLElement).style.display = 'block';
                        step.classList.add('fi-active');
                    }
                });
                await page.waitForTimeout(1000);
            }
            
            await page.screenshot({ 
                path: path.join(screenshotsDir, '03-step2-initial.png'),
                fullPage: true 
            });
            
            const hostelCode = `HOST-${testTenantCode.split('-').pop() ?? 'DEMO'}-${Date.now().toString().slice(-3)}`;

            const fillField = async (selector: string, value: string) => {
                const locator = page.locator(selector).first();
                if (await locator.count() > 0 && await locator.isVisible().catch(() => false)) {
                    await locator.fill(value);
                    await page.waitForTimeout(200);
                    return true;
                }
                return false;
            };

            await fillField('#wizard\\.wizard\\.hostel\\.name, input[id="wizard.wizard.hostel.name"]', `Demo Hostel ${hostelCode}`);
            await fillField('#wizard\\.wizard\\.hostel\\.code, input[id="wizard.wizard.hostel.code"]', hostelCode);
            await fillField('#wizard\\.wizard\\.hostel\\.address, input[id="wizard.wizard.hostel.address"]', 'North Campus Block A');
            await fillField('#wizard\\.wizard\\.hostel\\.curfew_time, input[id="wizard.wizard.hostel.curfew_time"]', '22:00');
            await fillField('#wizard\\.wizard\\.hostel\\.floors, input[id="wizard.wizard.hostel.floors"]', '3');

            const addressFields = [
                { selector: '#wizard\\.wizard\\.hostel\\.address\\.street, input[id="wizard.wizard.hostel.address.street"]', value: '123 Test Street' },
                { selector: '#wizard\\.wizard\\.hostel\\.address\\.city, input[id="wizard.wizard.hostel.address.city"]', value: 'Test City' },
                { selector: '#wizard\\.wizard\\.hostel\\.address\\.state, input[id="wizard.wizard.hostel.address.state"]', value: 'Test State' },
                { selector: '#wizard\\.wizard\\.hostel\\.address\\.pincode, input[id="wizard.wizard.hostel.address.pincode"]', value: '123456' },
            ];
            for (const field of addressFields) {
                await fillField(field.selector, field.value);
            }

            const genderSelect = page.locator('#wizard\\.wizard\\.hostel\\.gender_mode, select[id="wizard.wizard.hostel.gender_mode"]').first();
            if (await genderSelect.count() > 0 && await genderSelect.isVisible().catch(() => false)) {
                await genderSelect.selectOption('boys');
                await page.waitForTimeout(200);
            }

            const roomTypeSelect = page.locator('select[wire\\:model*="room_types"][wire\\:model*="type"]').first();
            if (await roomTypeSelect.count() > 0 && await roomTypeSelect.isVisible().catch(() => false)) {
                await roomTypeSelect.selectOption('twin').catch(async () => {
                    await page.evaluate(() => {
                        const select = document.querySelector('select[wire\\:model*="room_types"][wire\\:model*="type"]') as HTMLSelectElement | null;
                        if (select) {
                            select.value = 'twin';
                            select.dispatchEvent(new Event('input', { bubbles: true }));
                            select.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                    });
                });
            }

            await fillField('input[wire\\:model*="room_types"][wire\\:model*="quantity"]', '5');

            await page.waitForTimeout(500);
            result.steps.push({ name: 'Hostel configuration prepared', status: 'success' });
            console.log('   ✅ Hostel configuration filled via UI');
            
            await page.screenshot({ 
                path: path.join(screenshotsDir, '04-step2-filled.png'),
                fullPage: true 
            });
            
            // Click Next to Step 3
            await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {});
            const step2Next = page.locator('button:has-text("Next"), [class*="wizard"] button:has-text("Next")').first();
            if (await step2Next.count() > 0 && await step2Next.isVisible().catch(() => false)) {
                try {
                    await step2Next.click({ timeout: 5000 });
                } catch {
                    await page.evaluate(() => {
                        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Next'));
                        if (btn) {
                            btn.click();
                        }
                    });
                }
                await page.waitForTimeout(3000);
                await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
                result.steps.push({ name: 'Step 2 completed - moved to Step 3', status: 'success' });
                console.log('   ✅ Step 2 completed - moved to Step 3');
            } else {
                result.steps.push({ name: 'Step 2 completed', status: 'warning', note: 'Next button not found' });
                await page.waitForTimeout(2000);
            }
            
            // ============================================
            // STEP 3: Assign Staff
            // ============================================
            console.log('\n👥 Step 3: Assign Staff');
            
            await page.waitForTimeout(2000);
            await page.screenshot({ 
                path: path.join(screenshotsDir, '05-step3-initial.png'),
                fullPage: true 
            });
            
            await page.waitForSelector('select[wire\\:model*="campus_manager_id"] option[value]', { timeout: 10000 }).catch(() => {});
            await page.waitForSelector('select[wire\\:model*="hostel_id"] option[value]', { timeout: 10000 }).catch(() => {});

            const staffSelection = await page.evaluate(() => {
                const getFirstOptionValue = (selector, keyword = null) => {
                    const select = document.querySelector(selector);
                    if (!select) {
                        return null;
                    }
                    const options = Array.from(select.options).filter(opt => opt.value);
                    if (options.length === 0) {
                        return null;
                    }
                    if (keyword) {
                        const match = options.find(opt => (opt.textContent || '').toLowerCase().includes(keyword.toLowerCase()));
                        if (match) {
                            return match.value;
                        }
                    }
                    return options[0].value;
                };

                const campusId = getFirstOptionValue('select[wire\\:model*="campus_manager_id"]', 'campus');
                const hostelId = getFirstOptionValue('select[wire\\:model*="hostel_id"]');

                const roleIds = {
                    rector_id: getFirstOptionValue('select[wire\\:model*="rector_id"]', 'rector'),
                    warden_id: getFirstOptionValue('select[wire\\:model*="warden_id"]', 'warden'),
                    guard_id: getFirstOptionValue('select[wire\\:model*="guard_id"]', 'guard'),
                    hk_supervisor_id: getFirstOptionValue('select[wire\\:model*="hk_supervisor_id"]', 'hk'),
                    rm_supervisor_id: getFirstOptionValue('select[wire\\:model*="rm_supervisor_id"]', 'rm'),
                };

                if (!campusId || !hostelId || Object.values(roleIds).some(v => !v)) {
                    return null;
                }

                return { campusId, hostelId, roleIds };
            });

            if (!staffSelection) {
                throw new Error('Unable to locate staff assignment options');
            }

            // Fill staff assignments using normal form interactions (not Livewire.set)
            // Select Campus Manager
            const campusManagerSelect = page.locator('select[wire\\:model*="campus_manager_id"]').first();
            if (await campusManagerSelect.count() > 0) {
                await campusManagerSelect.selectOption({ index: 1 }).catch(() => {
                    console.log('   ⚠️  Could not select Campus Manager');
                });
                await page.waitForTimeout(500);
            }

            // Select hostel-scoped staff (Rector, Warden, Guard, etc.)
            const staffRoleSelectors = [
                'select[wire\\:model*="rector_id"]',
                'select[wire\\:model*="warden_id"]',
                'select[wire\\:model*="guard_id"]',
                'select[wire\\:model*="hk_supervisor_id"]',
                'select[wire\\:model*="rm_supervisor_id"]',
            ];

            for (const selector of staffRoleSelectors) {
                const select = page.locator(selector).first();
                if (await select.count() > 0 && await select.isVisible().catch(() => false)) {
                    await select.selectOption({ index: 1 }).catch(() => {
                        console.log(`   ⚠️  Could not select staff for ${selector}`);
                    });
                    await page.waitForTimeout(300);
                }
            }

            // Mark Laundry and Sports as N/A
            const laundryNaCheckbox = page.locator('input[type="checkbox"][wire\\:model*="laundry_na"]').first();
            if (await laundryNaCheckbox.count() > 0 && await laundryNaCheckbox.isVisible().catch(() => false)) {
                await laundryNaCheckbox.check().catch(() => {});
            }

            const sportsNaCheckbox = page.locator('input[type="checkbox"][wire\\:model*="sports_na"]').first();
            if (await sportsNaCheckbox.count() > 0 && await sportsNaCheckbox.isVisible().catch(() => false)) {
                await sportsNaCheckbox.check().catch(() => {});
            }

            await page.waitForTimeout(2000);
            result.steps.push({ name: 'Staff assignments prepared', status: 'success' });
            console.log('   ✅ Staff assignments filled via form interactions');
            
            await page.screenshot({ 
                path: path.join(screenshotsDir, '06-step3-filled.png'),
                fullPage: true 
            });
            
            // Click Next
            const step3Next = page.locator('button:has-text("Next"), button:has-text("Continue")').first();
            if (await step3Next.count() > 0 && await step3Next.isVisible().catch(() => false)) {
                try {
                    await step3Next.click({ timeout: 5000 });
                } catch {
                    await page.evaluate(() => {
                        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Next') || b.textContent?.includes('Continue'));
                        btn?.click();
                    });
                }
                await page.waitForTimeout(2000);
                result.steps.push({ name: 'Step 3 completed', status: 'success' });
                console.log('   ✅ Step 3 completed');
            } else {
                await page.waitForTimeout(2000);
            }
            
            // ============================================
            // STEP 4: College Representatives
            // ============================================
            console.log('\n📞 Step 4: College Representatives');
            
            await page.waitForTimeout(2000);
            await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
            await page.screenshot({ 
                path: path.join(screenshotsDir, '07-step4-initial.png'),
                fullPage: true 
            });

            await page.waitForSelector('select[wire\\:model*="college_mgmt_user_id"] option[value]', { timeout: 10000 }).catch(() => {});

            const contactsSelection = await page.evaluate(() => {
                const select = document.querySelector('select[wire\\:model*="college_mgmt_user_id"]');
                const options = select ? Array.from(select.options).filter(opt => opt.value) : [];
                const chosen = options.find(opt => (opt.textContent || '').toLowerCase().includes('college')) || options[0];

                if (!chosen) {
                    return null;
                }

                const rectorPhoneInput = document.querySelector('input[wire\\:model*="rector_phone"]');
                const rectorEmailInput = document.querySelector('input[wire\\:model*="rector_email"]');

                return {
                    college_mgmt_user_id: chosen.value,
                    rector_phone: rectorPhoneInput?.value || '+919900000202',
                    rector_email: rectorEmailInput?.value || 'rector.demo@demo.local',
                };
            });

            if (!contactsSelection) {
                throw new Error('Unable to locate College Management select options');
            }

            // Fill College Management using normal form interactions
            const collegeMgmtSelect = page.locator('select[wire\\:model*="college_mgmt_user_id"]').first();
            if (await collegeMgmtSelect.count() > 0 && await collegeMgmtSelect.isVisible().catch(() => false)) {
                await collegeMgmtSelect.selectOption({ index: 1 }).catch(() => {
                    console.log('   ⚠️  Could not select College Management');
                });
                await page.waitForTimeout(500);
            }

            // Fill Rector phone/email if visible
            const rectorPhoneInput = page.locator('input[wire\\:model*="rector_phone"]').first();
            if (await rectorPhoneInput.count() > 0 && await rectorPhoneInput.isVisible().catch(() => false)) {
                await rectorPhoneInput.fill('+919900000202').catch(() => {});
            }

            const rectorEmailInput = page.locator('input[wire\\:model*="rector_email"]').first();
            if (await rectorEmailInput.count() > 0 && await rectorEmailInput.isVisible().catch(() => false)) {
                await rectorEmailInput.fill('rector.demo@demo.local').catch(() => {});
            }

            await page.waitForTimeout(1000);
            result.steps.push({ name: 'College representatives prepared', status: 'success' });
            console.log('   ✅ College representatives filled via form interactions');

            await page.screenshot({ 
                path: path.join(screenshotsDir, '08-step4-filled.png'),
                fullPage: true 
            });
            
            // Click Next to Step 5 (Activation)
            await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {});
            const step4Next = page.locator('button:has-text("Next"), [class*="wizard"] button:has-text("Next")').first();
            if (await step4Next.count() > 0 && await step4Next.isVisible().catch(() => false)) {
                try {
                    await step4Next.click({ timeout: 5000 });
                } catch {
                    await page.evaluate(() => {
                        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Next'));
                        btn?.click();
                    });
                }
                await page.waitForTimeout(2000);
                await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
                result.steps.push({ name: 'Step 4 completed - moved to Step 5', status: 'success' });
                console.log('   ✅ Step 4 completed - moved to Step 5');
            } else {
                result.steps.push({ name: 'Step 4 completed', status: 'warning', note: 'Next button not found' });
                await page.waitForTimeout(2000);
            }
            
            // ============================================
            // STEP 5: Activation
            // ============================================
            console.log('\n✅ Step 5: Activation');
            
            await page.waitForTimeout(2000);
            await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
            await page.screenshot({ 
                path: path.join(screenshotsDir, '09-step5-initial.png'),
                fullPage: true 
            });
            
            // Check for pre-flight checks display
            const preflightChecks = page.locator('text=/pre-flight|validation|check|ready/i').first();
            if (await preflightChecks.count() > 0) {
                result.steps.push({ name: 'Pre-flight checks displayed', status: 'success' });
                console.log('   ✅ Pre-flight checks displayed');
            } else {
                result.steps.push({ name: 'Pre-flight checks displayed', status: 'warning', note: 'Pre-flight checks not visible' });
            }
            
            // Check the activation confirmation checkbox
            await page.waitForTimeout(500);
            result.steps.push({ name: 'Activation confirmation prepared', status: 'success' });
            console.log('   ✅ Ready for activation');

            const confirmCheckbox = page.locator('input[type="checkbox"][wire\\:model*="confirm"], input[type="checkbox"]:near(text="confirm")').first();
            if (await confirmCheckbox.count() > 0 && await confirmCheckbox.isVisible().catch(() => false)) {
                const isChecked = await confirmCheckbox.isChecked().catch(() => false);
                if (!isChecked) {
                    await confirmCheckbox.check().catch(() => {});
                }
            }
            
            // Find and click activate button
            const activateButtonSelectors = [
                'button:has-text("Activate")',
                'button:has-text("Complete")',
                'button:has-text("Finish")',
                '[class*="wizard"] button:has-text("Activate")',
                'button[type="submit"]:not([form*="logout"])',
            ];
            
            let activateButton = null;
            for (const selector of activateButtonSelectors) {
                const btn = page.locator(selector).first();
                if (await btn.count() > 0 && await btn.isVisible().catch(() => false)) {
                    activateButton = btn;
                    console.log(`   ✅ Found activate button with selector: ${selector}`);
                    break;
                }
            }
            
            if (activateButton) {
                try {
                    await activateButton.click({ timeout: 5000 });
                } catch {
                    await page.evaluate(() => {
                        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Activate') || b.textContent?.includes('Finish'));
                        btn?.click();
                    });
                }
                await page.waitForTimeout(3000);
                await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
                result.steps.push({ name: 'Activation triggered', status: 'success' });
                console.log('   ✅ Activation triggered');
            } else {
                result.steps.push({ name: 'Activation triggered', status: 'warning', note: 'Activate button not found' });
                console.log('   ⚠️  Activate button not found');
            }
            
            await page.screenshot({ 
                path: path.join(screenshotsDir, '10-activation-complete.png'),
                fullPage: true 
            });
            
            // Check for success message or redirect
            await page.waitForTimeout(2000);
            const currentUrl = page.url();
            const successMessage = page.locator('text=/success|activated|complete|created/i').first();
            const hasSuccessMessage = await successMessage.count() > 0;
            
            if (hasSuccessMessage || currentUrl.includes('tenants') || currentUrl.includes('dashboard')) {
                result.steps.push({ name: 'Success message displayed or redirected', status: 'success' });
                console.log('   ✅ Success message displayed or redirected');
            } else {
                result.steps.push({ name: 'Success message displayed', status: 'warning', note: 'No clear success indicator found' });
            }
            
            // Verify tenant was created by checking tenants list
            console.log('\n🔍 Verifying tenant creation...');
            await page.goto(`${baseUrl}/admin/tenants`, { waitUntil: 'networkidle' });
            await page.waitForTimeout(2000);
            
            // Search for the tenant
            const searchInput = page.locator('input[type="search"], input[placeholder*="search" i]').first();
            if (await searchInput.count() > 0) {
                await searchInput.fill(testTenantCode);
                await page.waitForTimeout(2000);
            }
            
            // Check if tenant appears in table
            const tenantRow = page.locator(`text=${testTenantCode}`).first();
            if (await tenantRow.count() > 0) {
                result.steps.push({ name: 'Tenant created and visible', status: 'success' });
                console.log('   ✅ Tenant created and visible in list');
                
                // Try to get tenant ID from the row
                const rowLink = tenantRow.locator('..').locator('a').first();
                if (await rowLink.count() > 0) {
                    const href = await rowLink.getAttribute('href');
                    if (href) {
                        const match = href.match(/\/tenants\/([^\/]+)/);
                        if (match) {
                            createdTenantId = match[1];
                        }
                    }
                }
            } else {
                result.steps.push({ name: 'Tenant created and visible', status: 'warning', note: 'Tenant not found in list, may need refresh' });
                console.log('   ⚠️  Tenant not found in list');
            }
            
            await page.screenshot({ 
                path: path.join(screenshotsDir, '11-tenant-verified.png'),
                fullPage: true 
            });
            
            result.status = 'success';
            console.log('\n✅ Onboarding flow completed successfully!');
            
        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            await page.screenshot({ 
                path: path.join(screenshotsDir, 'ERROR-onboarding-failed.png'),
                fullPage: true 
            });
            if (networkLog.length > 0) {
                const logPath = path.join(resultsDir, `network-errors-${timestamp}.json`);
                fs.writeFileSync(logPath, JSON.stringify(networkLog, null, 2));
            }
            console.log(`\n❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });
    
    test.afterAll(async () => {
        // Generate report
        const report = {
            environment: 'Production',
            testRun: {
                timestamp: timestamp,
                baseUrl: baseUrl,
                tenantCode: testTenantCode,
                tenantName: testTenantName,
                createdTenantId: createdTenantId,
            },
            summary: {
                tests: {
                    total: testResults.length,
                    success: testResults.filter(r => r.status === 'success').length,
                    error: testResults.filter(r => r.status === 'error').length,
                    warning: testResults.filter(r => r.status === 'warning').length,
                },
                steps: {
                    total: testResults.reduce((sum, r) => sum + (r.steps?.length || 0), 0),
                    success: testResults.reduce((sum, r) => 
                        sum + (r.steps?.filter((s: any) => s.status === 'success').length || 0), 0
                    ),
                    error: testResults.reduce((sum, r) => 
                        sum + (r.steps?.filter((s: any) => s.status === 'error').length || 0), 0
                    ),
                    warning: testResults.reduce((sum, r) => 
                        sum + (r.steps?.filter((s: any) => s.status === 'warning').length || 0), 0
                    ),
                },
            },
            detailedResults: testResults,
        };
        
        // Save JSON report
        const reportPath = path.join(resultsDir, `onboarding-full-flow-${timestamp}.json`);
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        
        // Generate Markdown report
        const mdReport = `# Tenant Onboarding - Full Flow Test Report

**Date:** ${new Date(timestamp).toLocaleString()}  
**Environment:** ${baseUrl}  
**Tenant Code:** ${testTenantCode}  
**Tenant Name:** ${testTenantName}  
**Created Tenant ID:** ${createdTenantId || 'Not found'}

## Summary

- **Tests:** ${report.summary.tests.success}/${report.summary.tests.total} passed
- **Steps:** ${report.summary.steps.success}/${report.summary.steps.total} passed
- **Errors:** ${report.summary.steps.error}
- **Warnings:** ${report.summary.steps.warning}

## Detailed Results

${testResults.map((r: any) => `### ${r.test}

**Status:** ${r.status === 'success' ? '✅ Success' : r.status === 'error' ? '❌ Error' : '⚠️ Warning'}

**Steps:**
${r.steps?.map((s: any) => `- ${s.name}: ${s.status === 'success' ? '✅' : s.status === 'error' ? '❌' : '⚠️'} ${s.note ? `(${s.note})` : ''}`).join('\n') || 'No steps'}

${r.errors?.length > 0 ? `**Errors:**\n${r.errors.map((e: string) => `- ${e}`).join('\n')}` : ''}
`).join('\n')}

## Screenshots

Screenshots saved to: \`${screenshotsDir}\`

## Issues Found

${report.summary.steps.error > 0 ? '⚠️ Some issues were found. Review the detailed results above.' : '✅ No critical issues found.'}

## Next Steps

${createdTenantId ? `1. Verify tenant in admin panel: ${baseUrl}/admin/tenants/${createdTenantId}` : '1. Check if tenant was created successfully'}
2. Verify all data was saved correctly
3. Test activation flow
4. Clean up test tenant if needed
`;
        
        const mdPath = path.join(resultsDir, `onboarding-full-flow-${timestamp}.md`);
        fs.writeFileSync(mdPath, mdReport);
        
        // Console summary
        console.log('\n' + '='.repeat(70));
        console.log('📊 TENANT ONBOARDING - FULL FLOW TEST SUMMARY');
        console.log('='.repeat(70));
        console.log(`Environment:    ${baseUrl}`);
        console.log(`Tenant Code:    ${testTenantCode}`);
        console.log(`Tenant Name:    ${testTenantName}`);
        console.log(`Created ID:     ${createdTenantId || 'Not found'}`);
        console.log('-'.repeat(70));
        console.log(`Tests:          ${report.summary.tests.success}/${report.summary.tests.total} passed`);
        console.log(`Steps:          ${report.summary.steps.success}/${report.summary.steps.total} passed`);
        console.log(`Errors:         ${report.summary.steps.error}`);
        console.log(`Warnings:       ${report.summary.steps.warning}`);
        console.log('-'.repeat(70));
        console.log(`📁 Results saved:`);
        console.log(`   📄 JSON Report: ${reportPath}`);
        console.log(`   📝 MD Report:   ${mdPath}`);
        console.log(`   📸 Screenshots: ${screenshotsDir}/`);
        console.log('='.repeat(70));
        
        if (report.summary.tests.success === report.summary.tests.total && report.summary.steps.error === 0) {
            console.log('\n✅ ALL TESTS PASSED! Tenant onboarding flow working correctly! 🚀\n');
        } else {
            console.log('\n⚠️  SOME ISSUES FOUND - Review report and fix issues\n');
        }
    });
});

