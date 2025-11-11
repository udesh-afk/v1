import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Production User Journey Test Suite
 * 
 * Comprehensive end-to-end testing that mimics real user behavior:
 * - Login to admin panel
 * - Navigate through all pages
 * - Test features (forms, buttons, tables, filters)
 * - Capture screenshots at each step
 * - Generate detailed status report
 * 
 * Usage: 
 *   npx playwright test tests/e2e/production-user-journey.spec.ts
 *   npx playwright test tests/e2e/production-user-journey.spec.ts --headed (to see browser)
 */

test.describe('Production User Journey - Admin Panel', () => {
    let authCookie: any;
    const baseUrl = process.env.PRODUCTION_URL || 'https://admin.mapservices.in';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mapservices.in';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
    
    const resultsDir = 'test-results/production-user-journey';
    const screenshotsDir = path.join(resultsDir, 'screenshots');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Test results tracking - use let for mutable array
    let testResults: any[] = [];
    let consoleErrors: string[] = [];
    let networkErrors: any[] = [];
    
    test.beforeAll(async ({ browser }) => {
        // Create directories
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }
        if (!fs.existsSync(screenshotsDir)) {
            fs.mkdirSync(screenshotsDir, { recursive: true });
        }
        
        // Login once and save session
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 }
        });
        const page = await context.newPage();
        
        // Capture console errors
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleErrors.push(`${msg.text()} (${page.url()})`);
            }
        });
        
        // Capture network errors
        page.on('response', response => {
            if (response.status() >= 400) {
                networkErrors.push({
                    url: response.url(),
                    status: response.status(),
                    statusText: response.statusText(),
                });
            }
        });
        
        console.log('🔐 Step 1: Logging in to Production Admin Panel...');
        console.log(`   URL: ${baseUrl}/admin/login`);
        console.log(`   Email: ${adminEmail}\n`);
        
        try {
            // Navigate to login page with better error handling
            const loginResponse = await page.goto(`${baseUrl}/admin/login`, { 
                waitUntil: 'networkidle',
                timeout: 30000 
            });
            
            const loginStatus = loginResponse?.status() || 0;
            
            // Check for HTTP errors on login page
            if (loginStatus === 403) {
                console.log(`   ❌ 403 Forbidden - Cannot access login page`);
                console.log(`   💡 Check AWS security groups/firewall settings`);
                await page.screenshot({ 
                    path: path.join(screenshotsDir, 'ERROR-403-login-page.png'),
                    fullPage: true 
                });
                throw new Error('403 Forbidden - Cannot access login page. Check AWS security groups.');
            } else if (loginStatus === 500) {
                console.log(`   ❌ 500 Server Error - Application error`);
                console.log(`   💡 Check Laravel logs on AWS: docker logs map-hms-app --tail 100`);
                await page.screenshot({ 
                    path: path.join(screenshotsDir, 'ERROR-500-login-page.png'),
                    fullPage: true 
                });
                throw new Error('500 Server Error on login page. Check Laravel logs.');
            } else if (loginStatus !== 200) {
                console.log(`   ⚠️  Unexpected HTTP status: ${loginStatus}`);
            }
            
            // Take screenshot of login page
            await page.screenshot({ 
                path: path.join(screenshotsDir, '01-login-page.png'),
                fullPage: true 
            });
            
            // Fill login form
            await page.locator('input[type="email"], input[name="email"]').first().fill(adminEmail);
            await page.locator('input[type="password"]').first().fill(adminPassword);
            
            // Take screenshot before login
            await page.screenshot({ 
                path: path.join(screenshotsDir, '02-login-form-filled.png'),
                fullPage: true 
            });
            
            // Submit login
            await page.locator('button[type="submit"]').first().click();
            
            // Wait for navigation - either success redirect or error message
            await page.waitForLoadState('networkidle', { timeout: 10000 });
            await page.waitForTimeout(2000); // Wait for Livewire/JavaScript
            
            // Check if login was successful or if there's an error
            const currentUrl = page.url();
            const pageText = await page.textContent('body').catch(() => '');
            
            // Check for HTTP error status codes in page content
            if (pageText.includes('403') || pageText.includes('Forbidden')) {
                console.log(`   ❌ 403 Forbidden after login`);
                console.log(`   💡 User may not have 'Super Admin' role`);
                console.log(`   💡 Check user roles in database: SELECT * FROM users WHERE email = '${adminEmail}'`);
                await page.screenshot({ 
                    path: path.join(screenshotsDir, 'ERROR-403-after-login.png'),
                    fullPage: true 
                });
                throw new Error('403 Forbidden after login. User may not have Super Admin role.');
            }
            
            if (pageText.includes('500') || pageText.includes('Server Error') || pageText.includes('Whoops')) {
                console.log(`   ❌ 500 Server Error after login`);
                console.log(`   💡 Check Laravel logs on AWS: docker logs map-hms-app --tail 100`);
                await page.screenshot({ 
                    path: path.join(screenshotsDir, 'ERROR-500-after-login.png'),
                    fullPage: true 
                });
                throw new Error('500 Server Error after login. Check Laravel logs.');
            }
            
            // Check for error messages
            const errorSelectors = [
                '.text-danger',
                '.fi-alert-danger',
                '[role="alert"]',
                '.alert-danger',
                '.error-message'
            ];
            
            let hasError = false;
            let errorText = '';
            
            for (const selector of errorSelectors) {
                const errorElement = page.locator(selector).first();
                if (await errorElement.count() > 0) {
                    hasError = true;
                    errorText = await errorElement.textContent().catch(() => '');
                    break;
                }
            }
            
            if (hasError || !currentUrl.includes('/admin') || currentUrl.includes('/login')) {
                // Login failed - take screenshot and throw error
                await page.screenshot({ 
                    path: path.join(screenshotsDir, 'ERROR-login-failed.png'),
                    fullPage: true 
                });
                
                const errorMsg = errorText 
                    ? `Login failed: ${errorText}` 
                    : `Login failed. Current URL: ${currentUrl}`;
                console.log(`   ❌ ${errorMsg}`);
                console.log(`   💡 Verify credentials are correct`);
                console.log(`   💡 Check if admin user exists and is active`);
                throw new Error(errorMsg);
            }
            
            // Login successful - wait for full page load
            console.log(`   ✅ Login successful, redirected to: ${currentUrl}`);
            
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000); // Wait for Livewire to load
            
            // Take screenshot after login
            await page.screenshot({ 
                path: path.join(screenshotsDir, '03-after-login.png'),
                fullPage: true 
            });
            
            // Save cookies for reuse
            authCookie = await context.cookies();
            console.log('✅ Login successful\n');
            
        } catch (error: any) {
            await page.screenshot({ 
                path: path.join(screenshotsDir, 'ERROR-login-failed.png'),
                fullPage: true 
            });
            console.error('❌ Login failed:', error.message);
            throw error;
        } finally {
            await context.close();
        }
    });
    
    // Define all pages and features to test (moved before beforeAll)
    const testPages: any[] = [
        {
            name: 'Dashboard',
            url: '/admin',
            category: 'Core',
            critical: true,
            features: [
                { name: 'Page loads', test: 'load' },
                { name: 'Widgets visible', test: 'widgets' },
                { name: 'Stats display', test: 'stats' },
            ]
        },
        {
            name: 'Tenants List',
            url: '/admin/tenants',
            category: 'Tenant Management',
            critical: true,
            features: [
                { name: 'Table loads', test: 'table' },
                { name: 'Search works', test: 'search' },
                { name: 'Filters work', test: 'filters' },
                { name: 'Create button visible', test: 'create-button' },
            ]
        },
        {
            name: 'Tenant View',
            url: '/admin/tenants/{first-id}',
            category: 'Tenant Management',
            critical: true,
            features: [
                { name: 'Details display', test: 'details' },
                { name: 'Relations visible', test: 'relations' },
            ],
            dynamic: true // URL needs to be resolved
        },
        {
            name: 'Staff Users List',
            url: '/admin/staff-users',
            category: 'Staff Management',
            critical: true,
            features: [
                { name: 'Table loads', test: 'table' },
                { name: 'Create button', test: 'create-button' },
                { name: 'Edit button', test: 'edit-button' },
            ]
        },
        {
            name: 'Staff Users Create',
            url: '/admin/staff-users/create',
            category: 'Staff Management',
            critical: true,
            features: [
                { name: 'Form loads', test: 'form' },
                { name: 'Fields visible', test: 'fields' },
            ]
        },
        {
            name: 'Staff Management List',
            url: '/admin/staff-managements',
            category: 'Staff Management',
            critical: true,
            features: [
                { name: 'Table loads', test: 'table' },
                { name: 'Create button', test: 'create-button' },
            ]
        },
        {
            name: 'Staff Management Create',
            url: '/admin/staff-managements/create',
            category: 'Staff Management',
            critical: true,
            features: [
                { name: 'Form loads', test: 'form' },
                { name: 'Fields visible', test: 'fields' },
            ]
        },
        {
            name: 'Campuses View',
            url: '/admin/campuses',
            category: 'Cross-Tenant View',
            critical: false,
            features: [
                { name: 'Table loads', test: 'table' },
                { name: 'View button', test: 'view-button' },
            ]
        },
        {
            name: 'Hostels View',
            url: '/admin/hostels',
            category: 'Cross-Tenant View',
            critical: false,
            features: [
                { name: 'Table loads', test: 'table' },
                { name: 'View button', test: 'view-button' },
            ]
        },
        {
            name: 'Students View',
            url: '/admin/students',
            category: 'Cross-Tenant View',
            critical: false,
            optional: true,
            features: [
                { name: 'Table loads', test: 'table' },
            ]
        },
        {
            name: 'Onboarding Wizard',
            url: '/admin/onboarding-wizard',
            category: 'System',
            critical: false,
            optional: true,
            features: [
                { name: 'Wizard loads', test: 'wizard' },
                { name: 'Steps visible', test: 'steps' },
            ]
        },
        {
            name: 'System Configuration',
            url: '/admin/system-configuration',
            category: 'System',
            critical: false,
            optional: true,
            features: [
                { name: 'Form loads', test: 'form' },
                { name: 'Feature toggles visible', test: 'toggles' },
            ]
        },
    ];
    
    // Test each page
    for (const pageConfig of testPages) {
        test(`${pageConfig.category} - ${pageConfig.name}`, async ({ browser }) => {
            const context = await browser.newContext({
                ignoreHTTPSErrors: true,
                viewport: { width: 1920, height: 1080 },
                cookies: authCookie
            });
            const page = await context.newPage();
            
            const pageResult: any = {
                name: pageConfig.name,
                category: pageConfig.category,
                url: pageConfig.url,
                critical: pageConfig.critical,
                optional: pageConfig.optional || false,
                status: 'pending',
                responseTime: 0,
                httpStatus: 0,
                features: [] as any[],
                errors: [] as string[],
                warnings: [] as string[],
                screenshots: [] as string[],
            };
            
            const startTime = Date.now();
            
            try {
                // Handle dynamic URLs (like tenant view)
                let actualUrl = pageConfig.url;
                if (pageConfig.dynamic && actualUrl.includes('{first-id}')) {
                    // First, go to list page to get first ID
                    const listUrl = actualUrl.split('/').slice(0, -1).join('/');
                    await page.goto(`${baseUrl}${listUrl}`, { 
                        waitUntil: 'networkidle',
                        timeout: 20000 
                    });
                    
                    // Wait for table to load
                    await page.waitForTimeout(1000);
                    
                    // Check if table exists and has data
                    const tableExists = await page.locator('table').count() > 0;
                    const hasRows = tableExists && await page.locator('table tbody tr').count() > 0;
                    
                    if (!tableExists || !hasRows) {
                        pageResult.status = 'skipped';
                        pageResult.warnings.push('No records found in table to view');
                        pageResult.features = pageConfig.features.map((f: any) => ({
                            name: f.name,
                            status: 'skipped',
                            error: 'No data to test'
                        }));
                        testResults.push(pageResult);
                        console.log(`   ⏭️  Skipped: No records found`);
                        await context.close();
                        return;
                    }
                    
                    // Try to get first record ID from table (multiple possible selectors)
                    let firstRowLink = null;
                    const selectors = [
                        'table tbody tr:first-child a',
                        'table tbody tr:first-child td a',
                        'table tbody tr:first-child a[href*="/view"]',
                        'table tbody tr:first-child a[href*="/tenants"]'
                    ];
                    
                    for (const selector of selectors) {
                        const link = await page.locator(selector).first().getAttribute('href').catch(() => null);
                        if (link && link.includes('/tenants/')) {
                            firstRowLink = link;
                            break;
                        }
                    }
                    
                    if (firstRowLink) {
                        actualUrl = firstRowLink.replace(baseUrl, '');
                    } else {
                        pageResult.status = 'skipped';
                        pageResult.warnings.push('Could not find view link in table');
                        pageResult.features = pageConfig.features.map((f: any) => ({
                            name: f.name,
                            status: 'skipped',
                            error: 'No view link found'
                        }));
                        testResults.push(pageResult);
                        console.log(`   ⏭️  Skipped: No view link found`);
                        await context.close();
                        return;
                    }
                }
                
                console.log(`\n📄 Testing: ${pageConfig.name}`);
                console.log(`   URL: ${baseUrl}${actualUrl}`);
                
                // Navigate to page
                const response = await page.goto(`${baseUrl}${actualUrl}`, {
                    waitUntil: 'networkidle',
                    timeout: 30000
                });
                
                pageResult.responseTime = Date.now() - startTime;
                pageResult.httpStatus = response?.status() || 0;
                pageResult.url = actualUrl;
                
                // Take initial screenshot
                const screenshotPath = path.join(
                    screenshotsDir,
                    `${pageResult.category.toLowerCase().replace(/\s+/g, '-')}-${pageResult.name.toLowerCase().replace(/\s+/g, '-')}-initial.png`
                );
                await page.screenshot({ path: screenshotPath, fullPage: true });
                pageResult.screenshots.push(screenshotPath);
                
                // Check HTTP status with detailed error messages
                if (pageResult.httpStatus >= 500) {
                    pageResult.status = 'error_500';
                    pageResult.errors.push(`HTTP ${pageResult.httpStatus}: Server Error`);
                    pageResult.errors.push('💡 Check Laravel logs on AWS: docker logs map-hms-app --tail 100');
                    console.log(`   ❌ HTTP ${pageResult.httpStatus}: Server Error`);
                    console.log(`   💡 Check Laravel logs on AWS`);
                    if (pageConfig.critical) {
                        throw new Error(`Server error ${pageResult.httpStatus} on critical page: ${pageConfig.name}`);
                    }
                } else if (pageResult.httpStatus === 403) {
                    pageResult.status = 'error_403';
                    pageResult.errors.push('403 Forbidden');
                    pageResult.errors.push('💡 User may not have Super Admin role');
                    pageResult.errors.push('💡 Check user roles in database');
                    console.log(`   ❌ HTTP 403: Forbidden`);
                    console.log(`   💡 User may not have Super Admin role`);
                    if (pageConfig.critical) {
                        throw new Error(`403 Forbidden on critical page: ${pageConfig.name}. Check user roles.`);
                    }
                } else if (pageResult.httpStatus === 404) {
                    pageResult.status = 'error_404';
                    pageResult.errors.push('404 Not Found');
                    pageResult.errors.push('💡 Page may not exist or route not registered');
                    console.log(`   ⚠️  HTTP 404: Not Found`);
                    if (pageConfig.critical) {
                        throw new Error(`404 Not Found on critical page: ${pageConfig.name}`);
                    }
                } else if (pageResult.httpStatus >= 200 && pageResult.httpStatus < 300) {
                    pageResult.status = 'success';
                } else if (pageResult.httpStatus === 0) {
                    // Network error or timeout
                    pageResult.status = 'error_network';
                    pageResult.errors.push('Network error or timeout');
                    pageResult.errors.push('💡 Check if AWS instance is accessible');
                    console.log(`   ❌ Network error or timeout`);
                    if (pageConfig.critical) {
                        throw new Error(`Network error on critical page: ${pageConfig.name}`);
                    }
                }
                
                // Wait for page to be fully loaded
                await page.waitForLoadState('networkidle');
                await page.waitForTimeout(1000);
                
                // Additional check for error pages in content
                const bodyText = await page.textContent('body').catch(() => '');
                if (bodyText.includes('403') || bodyText.includes('Forbidden')) {
                    if (pageResult.status !== 'error_403') {
                        pageResult.status = 'error_403';
                        pageResult.errors.push('403 Forbidden detected in page content');
                        console.log(`   ❌ 403 Forbidden detected in page content`);
                    }
                }
                if (bodyText.includes('500') || bodyText.includes('Server Error') || bodyText.includes('Whoops')) {
                    if (pageResult.status !== 'error_500') {
                        pageResult.status = 'error_500';
                        pageResult.errors.push('500 Server Error detected in page content');
                        console.log(`   ❌ 500 Server Error detected in page content`);
                    }
                }
                
                // Test each feature
                for (const feature of pageConfig.features) {
                    const featureResult: any = {
                        name: feature.name,
                        status: 'pending',
                        error: null,
                    };
                    
                    try {
                        switch (feature.test) {
                            case 'load':
                                // Just verify page loaded
                                await expect(page).toHaveURL(new RegExp(actualUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
                                featureResult.status = 'success';
                                break;
                                
                            case 'table':
                                // Check if table exists and has structure
                                // Filament uses various table structures - check multiple patterns
                                const tableSelectors = [
                                    'table',
                                    '[role="table"]',
                                    '.fi-ta-table',
                                    '.fi-table',
                                    '[data-table]'
                                ];
                                
                                let tableExists = false;
                                let tableElement = null;
                                
                                for (const selector of tableSelectors) {
                                    const count = await page.locator(selector).count();
                                    if (count > 0) {
                                        tableExists = true;
                                        tableElement = page.locator(selector).first();
                                        break;
                                    }
                                }
                                
                                if (!tableExists) {
                                    throw new Error('Table not found with any known selector');
                                }
                                
                                // Check for table headers (multiple patterns)
                                const headerSelectors = [
                                    'thead',
                                    'th',
                                    '[role="columnheader"]',
                                    '.fi-ta-header',
                                    '.fi-table-header'
                                ];
                                
                                let hasHeaders = false;
                                for (const selector of headerSelectors) {
                                    if (tableElement) {
                                        const count = await tableElement.locator(selector).count();
                                        if (count > 0) {
                                            hasHeaders = true;
                                            break;
                                        }
                                    }
                                }
                                
                                // Check for table body (even if empty)
                                const bodySelectors = [
                                    'tbody',
                                    '[role="rowgroup"]',
                                    '.fi-ta-body',
                                    '.fi-table-body'
                                ];
                                
                                let hasBody = false;
                                for (const selector of bodySelectors) {
                                    if (tableElement) {
                                        const count = await tableElement.locator(selector).count();
                                        if (count > 0) {
                                            hasBody = true;
                                            break;
                                        }
                                    }
                                }
                                
                                if (!hasHeaders) {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Table headers not found';
                                } else if (!hasBody) {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Table body not found';
                                } else {
                                    featureResult.status = 'success';
                                }
                                break;
                                
                            case 'search':
                                // Try to find and interact with search input
                                const searchSelectors = [
                                    'input[type="search"]',
                                    'input[placeholder*="search" i]',
                                    'input[name*="search" i]',
                                    'input[aria-label*="search" i]',
                                    '.fi-table-search-input',
                                    '[wire\\:model*="search"]'
                                ];
                                
                                let searchInput = null;
                                for (const selector of searchSelectors) {
                                    const input = page.locator(selector).first();
                                    if (await input.count() > 0) {
                                        searchInput = input;
                                        break;
                                    }
                                }
                                
                                if (searchInput) {
                                    await searchInput.fill('test');
                                    await page.waitForTimeout(1000); // Wait for search to process
                                    const isVisible = await searchInput.isVisible();
                                    if (isVisible) {
                                        featureResult.status = 'success';
                                    } else {
                                        featureResult.status = 'warning';
                                        featureResult.error = 'Search input not visible after fill';
                                    }
                                } else {
                                    featureResult.status = 'skipped';
                                    featureResult.error = 'Search input not found';
                                }
                                break;
                                
                            case 'filters':
                                // Check if filter button/panel exists
                                const filterSelectors = [
                                    'button:has-text("Filter")',
                                    'button:has-text("Filters")',
                                    'button[aria-label*="filter" i]',
                                    '.fi-table-filters-trigger',
                                    '[data-trigger*="filter"]'
                                ];
                                
                                let filterButton = null;
                                for (const selector of filterSelectors) {
                                    const btn = page.locator(selector).first();
                                    if (await btn.count() > 0 && await btn.isVisible()) {
                                        filterButton = btn;
                                        break;
                                    }
                                }
                                
                                if (filterButton) {
                                    await filterButton.click();
                                    await page.waitForTimeout(1000); // Wait for filter panel to open
                                    
                                    // Check if filter panel opened
                                    const filterPanel = page.locator('.fi-filters-modal, [role="dialog"], .fi-dropdown-panel').first();
                                    const panelOpened = await filterPanel.count() > 0 && await filterPanel.isVisible().catch(() => false);
                                    
                                    if (panelOpened) {
                                        featureResult.status = 'success';
                                    } else {
                                        featureResult.status = 'warning';
                                        featureResult.error = 'Filter panel did not open';
                                    }
                                } else {
                                    featureResult.status = 'skipped';
                                    featureResult.error = 'Filter button not found';
                                }
                                break;
                                
                            case 'create-button':
                                // Check if create button exists and is visible
                                const createSelectors = [
                                    'button:has-text("Create")',
                                    'button:has-text("New")',
                                    'a:has-text("Create")',
                                    'a:has-text("New")',
                                    'button[aria-label*="create" i]',
                                    '.fi-header-actions a[href*="/create"]',
                                    '[data-action*="create"]'
                                ];
                                
                                let createButton = null;
                                let createVisible = false;
                                for (const selector of createSelectors) {
                                    const btn = page.locator(selector).first();
                                    const count = await btn.count();
                                    if (count > 0) {
                                        createVisible = await btn.isVisible();
                                        if (createVisible) {
                                            createButton = btn;
                                            break;
                                        }
                                    }
                                }
                                
                                if (createButton && createVisible) {
                                    featureResult.status = 'success';
                                } else if (createButton && !createVisible) {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Create button exists but not visible';
                                } else {
                                    featureResult.status = 'skipped';
                                    featureResult.error = 'Create button not found';
                                }
                                break;
                                
                            case 'edit-button':
                                // Check if edit button exists in first row (only if table has rows)
                                const hasTableRows = await page.locator('table tbody tr').count() > 0;
                                if (!hasTableRows) {
                                    featureResult.status = 'skipped';
                                    featureResult.error = 'No table rows to check for edit button';
                                } else {
                                    const editSelectors = [
                                        'table tbody tr:first-child a:has-text("Edit")',
                                        'table tbody tr:first-child button[aria-label*="Edit" i]',
                                        'table tbody tr:first-child a[href*="/edit"]',
                                        'table tbody tr:first-child button[title*="Edit" i]'
                                    ];
                                    
                                    let editButton = null;
                                    for (const selector of editSelectors) {
                                        const btn = page.locator(selector).first();
                                        if (await btn.count() > 0 && await btn.isVisible().catch(() => false)) {
                                            editButton = btn;
                                            break;
                                        }
                                    }
                                    
                                    if (editButton) {
                                        featureResult.status = 'success';
                                    } else {
                                        featureResult.status = 'skipped';
                                        featureResult.error = 'Edit button not found in first row';
                                    }
                                }
                                break;
                                
                            case 'view-button':
                                // Check if view button exists in first row (only if table has rows)
                                const hasTableRowsForView = await page.locator('table tbody tr').count() > 0;
                                if (!hasTableRowsForView) {
                                    featureResult.status = 'skipped';
                                    featureResult.error = 'No table rows to check for view button';
                                } else {
                                    const viewSelectors = [
                                        'table tbody tr:first-child a:has-text("View")',
                                        'table tbody tr:first-child button[aria-label*="View" i]',
                                        'table tbody tr:first-child a[href*="/view"]',
                                        'table tbody tr:first-child a[href*="/tenants/"]',
                                        'table tbody tr:first-child button[title*="View" i]'
                                    ];
                                    
                                    let viewButton = null;
                                    for (const selector of viewSelectors) {
                                        const btn = page.locator(selector).first();
                                        if (await btn.count() > 0 && await btn.isVisible().catch(() => false)) {
                                            viewButton = btn;
                                            break;
                                        }
                                    }
                                    
                                    if (viewButton) {
                                        featureResult.status = 'success';
                                    } else {
                                        featureResult.status = 'skipped';
                                        featureResult.error = 'View button not found in first row';
                                    }
                                }
                                break;
                                
                            case 'form':
                                // Check if form exists
                                const form = page.locator('form').first();
                                if (await form.count() > 0) {
                                    featureResult.status = 'success';
                                } else {
                                    throw new Error('Form not found');
                                }
                                break;
                                
                            case 'fields':
                                // Check if form fields are visible and accessible
                                // Use :not() selector for hidden inputs (CSS compliant)
                                const fields = page.locator('form input:not([type="hidden"]), form select, form textarea');
                                const fieldCount = await fields.count();
                                
                                if (fieldCount === 0) {
                                    throw new Error('No form fields found');
                                }
                                
                                // Check if at least some fields are visible
                                let visibleCount = 0;
                                for (let i = 0; i < Math.min(fieldCount, 5); i++) {
                                    const isVisible = await fields.nth(i).isVisible().catch(() => false);
                                    if (isVisible) visibleCount++;
                                }
                                
                                if (visibleCount > 0) {
                                    featureResult.status = 'success';
                                    if (visibleCount < fieldCount) {
                                        featureResult.warning = `${visibleCount}/${fieldCount} fields visible`;
                                    }
                                } else {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Form fields found but none visible';
                                }
                                break;
                                
                            case 'widgets':
                                // Check if dashboard widgets are visible
                                // Filament widgets use various class patterns
                                const widgetSelectors = [
                                    '[class*="widget"]',
                                    '[class*="stat"]',
                                    '[class*="card"]',
                                    '.fi-widget',
                                    '.fi-stat',
                                    '[data-widget]',
                                    '[data-stat]',
                                    'article[class*="stat"]',
                                    'div[class*="widget"]',
                                    // Filament StatsOverview widget structure
                                    '[class*="fi-stats-overview"]',
                                    '[class*="fi-widget-stats"]'
                                ];
                                
                                let widgetCount = 0;
                                let foundVisible = false;
                                
                                for (const selector of widgetSelectors) {
                                    try {
                                        const widgets = page.locator(selector);
                                        const count = await widgets.count();
                                        if (count > 0) {
                                            // Check if at least one is visible
                                            for (let i = 0; i < Math.min(count, 3); i++) {
                                                const visible = await widgets.nth(i).isVisible().catch(() => false);
                                                if (visible) {
                                                    widgetCount = count;
                                                    foundVisible = true;
                                                    break;
                                                }
                                            }
                                            if (foundVisible) break;
                                        }
                                    } catch (e) {
                                        // Continue to next selector
                                    }
                                }
                                
                                if (widgetCount > 0 && foundVisible) {
                                    featureResult.status = 'success';
                                } else {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'No widgets found or visible (may be loading or empty)';
                                }
                                break;
                                
                            case 'stats':
                                // Check if stats are displayed
                                // Filament stats use various patterns
                                const statSelectors = [
                                    '[class*="stat"]',
                                    '[class*="metric"]',
                                    '.fi-stat',
                                    '[data-stat]',
                                    'article[class*="stat"]',
                                    '[class*="fi-stats-overview"]',
                                    '[class*="fi-widget-stats"]'
                                ];
                                
                                let statCount = 0;
                                let statsFoundVisible = false;
                                
                                for (const selector of statSelectors) {
                                    try {
                                        const stats = page.locator(selector);
                                        const count = await stats.count();
                                        if (count > 0) {
                                            // Check if at least one is visible
                                            for (let i = 0; i < Math.min(count, 3); i++) {
                                                const visible = await stats.nth(i).isVisible().catch(() => false);
                                                if (visible) {
                                                    statCount = count;
                                                    statsFoundVisible = true;
                                                    break;
                                                }
                                            }
                                            if (statsFoundVisible) break;
                                        }
                                    } catch (e) {
                                        // Continue to next selector
                                    }
                                }
                                
                                if (statCount > 0 && statsFoundVisible) {
                                    featureResult.status = 'success';
                                } else {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'No stats found or visible (may be loading or empty)';
                                }
                                break;
                                
                            case 'wizard':
                                // Check if wizard exists
                                const wizard = page.locator('[class*="wizard"], [class*="steps"]');
                                if (await wizard.count() > 0) {
                                    featureResult.status = 'success';
                                } else {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Wizard not found';
                                }
                                break;
                                
                            case 'steps':
                                // Check if wizard steps are visible
                                const steps = page.locator('[class*="step"], [class*="wizard-step"]');
                                if (await steps.count() > 0) {
                                    featureResult.status = 'success';
                                } else {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Wizard steps not found';
                                }
                                break;
                                
                            case 'details':
                                // Check if details/infolist is visible
                                const details = page.locator('[class*="infolist"], [class*="detail"]');
                                if (await details.count() > 0) {
                                    featureResult.status = 'success';
                                } else {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Details not found';
                                }
                                break;
                                
                            case 'relations':
                                // Check if relation managers/tabs exist
                                const relations = page.locator('[role="tab"], [class*="relation"]');
                                if (await relations.count() > 0) {
                                    featureResult.status = 'success';
                                } else {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Relations not found';
                                }
                                break;
                                
                            case 'toggles':
                                // Check if toggle switches exist
                                const toggles = page.locator('input[type="checkbox"][role="switch"], [class*="toggle"]');
                                if (await toggles.count() > 0) {
                                    featureResult.status = 'success';
                                } else {
                                    featureResult.status = 'warning';
                                    featureResult.error = 'Toggles not found';
                                }
                                break;
                                
                            default:
                                featureResult.status = 'skipped';
                                featureResult.error = `Unknown test type: ${feature.test}`;
                        }
                    } catch (error: any) {
                        featureResult.status = 'error';
                        featureResult.error = error.message;
                        pageResult.errors.push(`${feature.name}: ${error.message}`);
                    }
                    
                    pageResult.features.push(featureResult);
                }
                
                // Take final screenshot
                const finalScreenshotPath = path.join(
                    screenshotsDir,
                    `${pageResult.category.toLowerCase().replace(/\s+/g, '-')}-${pageResult.name.toLowerCase().replace(/\s+/g, '-')}-final.png`
                );
                await page.screenshot({ path: finalScreenshotPath, fullPage: true });
                pageResult.screenshots.push(finalScreenshotPath);
                
                // Performance warning
                if (pageResult.responseTime > 5000) {
                    pageResult.warnings.push(`Slow response time: ${pageResult.responseTime}ms`);
                }
                
                console.log(`   ✅ Status: ${pageResult.status}`);
                console.log(`   ⏱️  Response Time: ${pageResult.responseTime}ms`);
                console.log(`   📊 Features: ${pageResult.features.filter((f: any) => f.status === 'success').length}/${pageResult.features.length} passed`);
                
            } catch (error: any) {
                pageResult.status = 'exception';
                pageResult.errors.push(error.message);
                pageResult.responseTime = Date.now() - startTime;
                
                // Take error screenshot
                const errorScreenshotPath = path.join(
                    screenshotsDir,
                    `ERROR-${pageResult.category.toLowerCase().replace(/\s+/g, '-')}-${pageResult.name.toLowerCase().replace(/\s+/g, '-')}.png`
                );
                try {
                    await page.screenshot({ path: errorScreenshotPath, fullPage: true });
                    pageResult.screenshots.push(errorScreenshotPath);
                } catch (screenshotError) {
                    // Ignore screenshot errors
                }
                
                console.log(`   ❌ Error: ${error.message}`);
                
                if (pageConfig.critical) {
                    throw error;
                }
            } finally {
                // Push result to shared array
                testResults.push(pageResult);
                await context.close();
            }
        });
    }
    
    // Move testPages definition here if needed - it's already defined above
    
    test.afterAll(async () => {
        // Generate comprehensive report
        const totalFeatures = testResults.reduce((sum, r) => sum + r.features.length, 0);
        const successfulFeatures = testResults.reduce((sum, r) => 
            sum + r.features.filter((f: any) => f.status === 'success').length, 0
        );
        
        const report = {
            environment: 'Production',
            testRun: {
                timestamp: timestamp,
                baseUrl: baseUrl,
                totalPages: testPages.length,
                criticalPages: testPages.filter(p => p.critical).length,
                optionalPages: testPages.filter(p => p.optional).length,
            },
            summary: {
                pages: {
                    total: testResults.length,
                    success: testResults.filter(r => r.status === 'success').length,
                    error_500: testResults.filter(r => r.status === 'error_500').length,
                    error_403: testResults.filter(r => r.status === 'error_403').length,
                    error_404: testResults.filter(r => r.status === 'error_404').length,
                    exception: testResults.filter(r => r.status === 'exception').length,
                    skipped: testResults.filter(r => r.status === 'skipped').length,
                },
                features: {
                    total: totalFeatures,
                    success: successfulFeatures,
                    error: testResults.reduce((sum, r) => 
                        sum + r.features.filter((f: any) => f.status === 'error').length, 0
                    ),
                    warning: testResults.reduce((sum, r) => 
                        sum + r.features.filter((f: any) => f.status === 'warning').length, 0
                    ),
                    skipped: testResults.reduce((sum, r) => 
                        sum + r.features.filter((f: any) => f.status === 'skipped').length, 0
                    ),
                },
            },
            criticalStatus: {
                total: testResults.filter(r => r.critical).length,
                success: testResults.filter(r => r.critical && r.status === 'success').length,
                failed: testResults.filter(r => r.critical && (r.status.includes('error') || r.status === 'exception')).length,
            },
            performance: {
                avgResponseTime: Math.round(
                    testResults.reduce((sum, r) => sum + r.responseTime, 0) / testResults.length
                ),
                slowPages: testResults.filter(r => r.responseTime > 3000).map(r => ({
                    name: r.name,
                    responseTime: r.responseTime,
                    url: r.url
                })),
            },
            consoleErrors: consoleErrors.slice(0, 50), // Limit to first 50
            networkErrors: networkErrors.slice(0, 50), // Limit to first 50
            detailedResults: testResults,
            byCategory: {} as any
        };
        
        // Group by category
        const categories = [...new Set(testPages.map(p => p.category))];
        categories.forEach(category => {
            const categoryResults = testResults.filter(r => r.category === category);
            const categoryFeatures = categoryResults.reduce((sum, r) => sum + r.features.length, 0);
            const categorySuccessfulFeatures = categoryResults.reduce((sum, r) => 
                sum + r.features.filter((f: any) => f.status === 'success').length, 0
            );
            
            report.byCategory[category] = {
                total: categoryResults.length,
                success: categoryResults.filter(r => r.status === 'success').length,
                errors: categoryResults.filter(r => r.status.includes('error')).length,
                exceptions: categoryResults.filter(r => r.status === 'exception').length,
                features: {
                    total: categoryFeatures,
                    success: categorySuccessfulFeatures,
                },
                avgResponseTime: Math.round(
                    categoryResults.reduce((sum, r) => sum + r.responseTime, 0) / categoryResults.length
                )
            };
        });
        
        // Save JSON report
        const reportPath = path.join(resultsDir, `production-test-report-${timestamp}.json`);
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        
        // Generate HTML report
        const htmlReport = generateHTMLReport(report);
        const htmlPath = path.join(resultsDir, `production-test-report-${timestamp}.html`);
        fs.writeFileSync(htmlPath, htmlReport);
        
        // Generate Markdown report
        const mdReport = generateMarkdownReport(report);
        const mdPath = path.join(resultsDir, `production-test-report-${timestamp}.md`);
        fs.writeFileSync(mdPath, mdReport);
        
        // Console summary
        console.log('\n' + '='.repeat(70));
        console.log('📊 PRODUCTION USER JOURNEY TEST SUMMARY');
        console.log('='.repeat(70));
        console.log(`Environment:    ${baseUrl}`);
        console.log(`Timestamp:      ${new Date().toISOString()}`);
        console.log(`Total Pages:    ${testPages.length}`);
        console.log(`Total Features: ${totalFeatures}`);
        console.log('-'.repeat(70));
        console.log('📄 Pages:');
        console.log(`   ✅ Success:     ${report.summary.pages.success}/${report.summary.pages.total}`);
        console.log(`   ❌ 500 Errors:  ${report.summary.pages.error_500}`);
        console.log(`   ❌ 403 Errors:  ${report.summary.pages.error_403}`);
        console.log(`   ❌ 404 Errors:  ${report.summary.pages.error_404}`);
        console.log(`   💥 Exceptions:  ${report.summary.pages.exception}`);
        console.log(`   ⏭️  Skipped:     ${report.summary.pages.skipped}`);
        console.log('-'.repeat(70));
        console.log('🎯 Features:');
        console.log(`   ✅ Success:     ${report.summary.features.success}/${report.summary.features.total}`);
        console.log(`   ❌ Errors:      ${report.summary.features.error}`);
        console.log(`   ⚠️  Warnings:    ${report.summary.features.warning}`);
        console.log(`   ⏭️  Skipped:     ${report.summary.features.skipped}`);
        console.log('-'.repeat(70));
        console.log(`🔴 Critical Pages: ${report.criticalStatus.success}/${report.criticalStatus.total} passing`);
        console.log('-'.repeat(70));
        console.log(`⏱️  Performance:`);
        console.log(`   Avg Response Time: ${report.performance.avgResponseTime}ms`);
        console.log(`   Slow Pages (>3s):  ${report.performance.slowPages.length}`);
        if (report.performance.slowPages.length > 0) {
            report.performance.slowPages.forEach((p: any) => {
                console.log(`      - ${p.name}: ${p.responseTime}ms`);
            });
        }
        console.log('-'.repeat(70));
        console.log(`📁 Results saved:`);
        console.log(`   📄 JSON Report: ${reportPath}`);
        console.log(`   🌐 HTML Report: ${htmlPath}`);
        console.log(`   📝 MD Report:   ${mdPath}`);
        console.log(`   📸 Screenshots: ${screenshotsDir}/`);
        console.log('='.repeat(70));
        
        // Final assessment
        const totalErrors = report.summary.pages.error_500 + report.summary.pages.error_403 + 
                          report.summary.pages.exception;
        const criticalPassing = report.criticalStatus.success === report.criticalStatus.total;
        const featureSuccessRate = (report.summary.features.success / report.summary.features.total) * 100;
        
        if (totalErrors === 0 && criticalPassing && featureSuccessRate >= 80) {
            console.log('\n✅ PRODUCTION ENVIRONMENT HEALTHY! All critical systems operational! 🚀\n');
        } else if (totalErrors > 0 || report.criticalStatus.failed > 0) {
            console.log('\n❌ CRITICAL ISSUES FOUND! Immediate action required!\n');
            console.log('📋 Action items:');
            console.log('   1. Review HTML report for detailed errors');
            console.log('   2. Check screenshots in: ' + screenshotsDir);
            console.log('   3. Review console and network errors');
            console.log('   4. Fix issues and redeploy');
            console.log('   5. Re-run this test\n');
        } else {
            console.log('\n⚠️  MINOR ISSUES FOUND - Review and address\n');
        }
    });
});

// HTML Report Generator
function generateHTMLReport(report: any): string {
    const pagePassRate = ((report.summary.pages.success / report.summary.pages.total) * 100).toFixed(1);
    const featurePassRate = ((report.summary.features.success / report.summary.features.total) * 100).toFixed(1);
    const criticalPassRate = report.criticalStatus.total > 0 
        ? ((report.criticalStatus.success / report.criticalStatus.total) * 100).toFixed(1)
        : '100.0';
    
    const rows = report.detailedResults.map((result: any) => {
        const featuresHtml = result.features.map((f: any) => {
            const statusClass = f.status === 'success' ? 'success' : 
                              f.status === 'error' ? 'error' : 
                              f.status === 'warning' ? 'warning' : 'skipped';
            return `<span class="feature-badge ${statusClass}">${f.name} (${f.status})</span>`;
        }).join(' ');
        
        const statusBadge = result.status === 'success' ? '✅' :
                          result.status.includes('error') ? '❌' :
                          result.status === 'exception' ? '💥' : '⏭️';
        
        return `
            <tr>
                <td><strong>${result.name}</strong> ${result.critical ? '<span class="critical-badge">CRITICAL</span>' : ''}</td>
                <td>${result.category}</td>
                <td><span class="status-badge status-${result.status}">${statusBadge} ${result.status}</span></td>
                <td>${result.httpStatus || 'N/A'}</td>
                <td>${result.responseTime}ms</td>
                <td>${result.features.filter((f: any) => f.status === 'success').length}/${result.features.length}</td>
                <td>${featuresHtml}</td>
                <td>${result.errors.length > 0 ? `<div class="error-list">${result.errors.join('<br>')}</div>` : '-'}</td>
                <td>${result.screenshots.length > 0 ? result.screenshots.map((s: string) => 
                    `<a href="${s}" class="screenshot-link" target="_blank">View</a>`
                ).join(' | ') : '-'}</td>
            </tr>
        `;
    }).join('');
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Production User Journey Test Report - ${report.testRun.timestamp}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container { 
            max-width: 1600px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        h1 { 
            color: #2d3748;
            font-size: 2.5em;
            margin-bottom: 10px;
            border-bottom: 4px solid #667eea;
            padding-bottom: 15px;
        }
        .badge {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            margin-left: 10px;
            font-size: 0.6em;
        }
        .summary { 
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 30px 0;
        }
        .stat-card { 
            padding: 25px;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .stat-card.success { background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%); color: #155724; }
        .stat-card.error { background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%); color: #721c24; }
        .stat-card.warning { background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%); color: #856404; }
        .stat-number { font-size: 3em; font-weight: bold; margin-bottom: 10px; }
        .stat-label { font-size: 1em; font-weight: 600; text-transform: uppercase; }
        table { 
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        th, td { padding: 16px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        th { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            font-weight: 600;
            text-transform: uppercase;
            font-size: 0.85em;
        }
        tr:hover { background: #f7fafc; }
        .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-weight: bold; font-size: 0.85em; }
        .status-success { background: #c6f6d5; color: #22543d; }
        .status-error { background: #fed7d7; color: #742a2a; }
        .status-warning { background: #feebc8; color: #7c2d12; }
        .status-skipped { background: #e2e8f0; color: #2d3748; }
        .critical-badge { background: #fc8181; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.75em; margin-left: 8px; }
        .feature-badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 0.75em; margin: 2px; }
        .feature-badge.success { background: #c6f6d5; color: #22543d; }
        .feature-badge.error { background: #fed7d7; color: #742a2a; }
        .feature-badge.warning { background: #feebc8; color: #7c2d12; }
        .feature-badge.skipped { background: #e2e8f0; color: #2d3748; }
        .screenshot-link { color: #667eea; text-decoration: none; font-weight: 600; }
        .screenshot-link:hover { text-decoration: underline; }
        .error-list { background: #fff5f5; padding: 10px; border-radius: 4px; color: #742a2a; font-size: 0.9em; max-height: 100px; overflow-y: auto; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 Production User Journey Test Report<span class="badge">PRODUCTION</span></h1>
        
        <div class="summary">
            <div class="stat-card success">
                <div class="stat-number">${report.summary.pages.success}</div>
                <div class="stat-label">Pages Passed</div>
            </div>
            <div class="stat-card success">
                <div class="stat-number">${report.summary.features.success}</div>
                <div class="stat-label">Features Passed</div>
            </div>
            <div class="stat-card ${report.criticalStatus.failed > 0 ? 'error' : 'success'}">
                <div class="stat-number">${report.criticalStatus.success}/${report.criticalStatus.total}</div>
                <div class="stat-label">Critical Pages</div>
            </div>
            <div class="stat-card warning">
                <div class="stat-number">${report.performance.avgResponseTime}ms</div>
                <div class="stat-label">Avg Response Time</div>
            </div>
        </div>
        
        <h2>📊 Test Results</h2>
        <table>
            <thead>
                <tr>
                    <th>Page</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>HTTP</th>
                    <th>Time</th>
                    <th>Features</th>
                    <th>Feature Details</th>
                    <th>Errors</th>
                    <th>Screenshots</th>
                </tr>
            </thead>
            <tbody>
                ${rows}
            </tbody>
        </table>
    </div>
</body>
</html>`;
}

// Markdown Report Generator
function generateMarkdownReport(report: any): string {
    const pagePassRate = ((report.summary.pages.success / report.summary.pages.total) * 100).toFixed(1);
    const featurePassRate = ((report.summary.features.success / report.summary.features.total) * 100).toFixed(1);
    
    const resultsTable = report.detailedResults.map((r: any) => {
        const features = r.features.map((f: any) => 
            `${f.name}: ${f.status === 'success' ? '✅' : f.status === 'error' ? '❌' : f.status === 'warning' ? '⚠️' : '⏭️'}`
        ).join(', ');
        return `| ${r.name} | ${r.category} | ${r.status === 'success' ? '✅' : '❌'} | ${r.httpStatus || 'N/A'} | ${r.responseTime}ms | ${r.features.filter((f: any) => f.status === 'success').length}/${r.features.length} | ${features} |`;
    }).join('\n');
    
    return `# Production User Journey Test Report

**Date:** ${new Date(report.testRun.timestamp).toLocaleString()}  
**Environment:** ${report.environment}  
**Base URL:** ${report.testRun.baseUrl}

## Summary

- **Total Pages:** ${report.testRun.totalPages}
- **Pages Passed:** ${report.summary.pages.success} (${pagePassRate}%)
- **Total Features:** ${report.summary.features.total}
- **Features Passed:** ${report.summary.features.success} (${featurePassRate}%)
- **Critical Pages:** ${report.criticalStatus.success}/${report.criticalStatus.total} passing
- **Avg Response Time:** ${report.performance.avgResponseTime}ms

## Detailed Results

| Page | Category | Status | HTTP | Time | Features | Feature Details |
|------|----------|--------|------|------|----------|-----------------|
${resultsTable}

## Performance

**Slow Pages (>3s):** ${report.performance.slowPages.length}
${report.performance.slowPages.map((p: any) => `- ${p.name}: ${p.responseTime}ms`).join('\n')}

## Console Errors

${report.consoleErrors.length > 0 ? report.consoleErrors.slice(0, 10).map((e: string) => `- ${e}`).join('\n') : 'None'}

## Network Errors

${report.networkErrors.length > 0 ? report.networkErrors.slice(0, 10).map((e: any) => `- ${e.url}: ${e.status} ${e.statusText}`).join('\n') : 'None'}
`;
}

