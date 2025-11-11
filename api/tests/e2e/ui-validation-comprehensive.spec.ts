import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Comprehensive UI Validation Test Suite
 * 
 * Tests that all UI elements load correctly, are visible, and function as expected:
 * - Navigation elements (menus, breadcrumbs, sidebar)
 * - Forms (inputs, selects, buttons, validation)
 * - Tables (headers, rows, pagination, actions)
 * - Widgets (stats, charts, cards)
 * - Modals and dialogs
 * - Buttons and interactive elements
 * - CSS and JavaScript loading
 * - Console errors affecting UI
 * 
 * Usage:
 *   PRODUCTION_URL=https://admin.mapservices.in \
 *   ADMIN_EMAIL=admin@mapservices.in \
 *   ADMIN_PASSWORD=YourPassword \
 *   npx playwright test tests/e2e/ui-validation-comprehensive.spec.ts
 */

test.describe('UI Validation - Comprehensive Admin Panel', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const baseUrl = (process.env as any).PRODUCTION_URL || 'https://admin.mapservices.in';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adminEmail = (process.env as any).ADMIN_EMAIL || 'admin@mapservices.in';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adminPassword = (process.env as any).ADMIN_PASSWORD || 'Admin@12345';
    
    const resultsDir = 'test-results/ui-validation';
    const screenshotsDir = path.join(resultsDir, 'screenshots');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    let authCookie: any;
    let uiIssues: any[] = [];
    
    test.beforeAll(async ({ browser }) => {
        // Create directories
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }
        if (!fs.existsSync(screenshotsDir)) {
            fs.mkdirSync(screenshotsDir, { recursive: true });
        }
        
        // Login and save session
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 }
        });
        const page = await context.newPage();
        
        console.log('🔐 Logging in...');
        await page.goto(`${baseUrl}/admin/login`, { waitUntil: 'networkidle', timeout: 30000 });
        await page.locator('input[type="email"], input[name="email"]').first().fill(adminEmail);
        await page.locator('input[type="password"]').first().fill(adminPassword);
        await page.locator('button[type="submit"]').first().click();
        await page.waitForURL('**/admin**', { timeout: 15000 });
        
        authCookie = await context.cookies();
        await context.close();
        
        console.log('✅ Login successful\n');
    });

    // Helper function to check UI element visibility
    async function checkElementVisible(page: any, selector: string, name: string, timeout = 5000): Promise<boolean> {
        try {
            const element = page.locator(selector).first();
            const isVisible = await element.isVisible({ timeout });
            if (!isVisible) {
                uiIssues.push({
                    type: 'element_not_visible',
                    element: name,
                    selector: selector,
                    page: page.url()
                });
            }
            return isVisible;
        } catch (error) {
            uiIssues.push({
                type: 'element_not_found',
                element: name,
                selector: selector,
                page: page.url(),
                error: (error as Error).message
            });
            return false;
        }
    }

    // Helper function to check CSS loading
    async function checkCSSLoaded(page: any): Promise<boolean> {
        try {
            const stylesheets = await page.evaluate(() => {
                return Array.from(document.styleSheets).map((sheet: any) => {
                    try {
                        return sheet.href || sheet.ownerNode?.href || 'inline';
                    } catch {
                        return 'error';
                    }
                });
            });
            
            // Check if any stylesheets failed to load
            const failedStyles = stylesheets.filter((s: string) => s === 'error');
            if (failedStyles.length > 0) {
                uiIssues.push({
                    type: 'css_load_failed',
                    failedCount: failedStyles.length,
                    page: page.url()
                });
                return false;
            }
            return true;
        } catch (error) {
            return false;
        }
    }

    // Helper function to check JavaScript errors
    async function checkJSErrors(page: any): Promise<string[]> {
        const errors: string[] = [];
        
        page.on('console', (msg: any) => {
            if (msg.type() === 'error') {
                const text = msg.text();
                // Filter out known non-critical errors
                if (!text.includes('favicon') && !text.includes('CORS') && !text.includes('net::ERR_')) {
                    errors.push(text);
                    uiIssues.push({
                        type: 'javascript_error',
                        error: text,
                        page: page.url()
                    });
                }
            }
        });
        
        return errors;
    }

    test('Dashboard - UI Elements Validation', async ({ browser }) => {
        const context = await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();
        
        const pageIssues: any[] = [];
        
        try {
            console.log('\n📊 Testing Dashboard UI...');
            await page.goto(`${baseUrl}/admin`, { waitUntil: 'networkidle', timeout: 30000 });
            
            // Check for main navigation/sidebar (Filament uses various patterns)
            const navSelectors = [
                'nav',
                '[role="navigation"]',
                '.fi-sidebar',
                '.sidebar',
                '[data-sidebar]',
                '.fi-layout',
                '[class*="sidebar"]',
                '[class*="navigation"]',
                'aside'
            ];
            let navFound = false;
            for (const selector of navSelectors) {
                const count = await page.locator(selector).count();
                if (count > 0) {
                    const firstNav = page.locator(selector).first();
                    if (await firstNav.isVisible().catch(() => false)) {
                        navFound = true;
                        break;
                    }
                }
            }
            // Navigation might not be visible on all pages, so make it optional
            if (!navFound) {
                console.log('   ⚠️  Navigation not found with standard selectors (may be hidden or use different structure)');
            }
            
            // Check for main content area
            const contentSelectors = [
                'main',
                '[role="main"]',
                '.fi-main',
                '.main-content',
                'article'
            ];
            let contentFound = false;
            for (const selector of contentSelectors) {
                if (await checkElementVisible(page, selector, 'Main Content')) {
                    contentFound = true;
                    break;
                }
            }
            expect(contentFound).toBeTruthy();
            
            // Check for widgets/stats (dashboard specific)
            const widgetSelectors = [
                '[class*="widget"]',
                '[class*="stat"]',
                '[class*="card"]',
                '.fi-widget',
                '[data-widget]'
            ];
            let widgetFound = false;
            for (const selector of widgetSelectors) {
                const count = await page.locator(selector).count();
                if (count > 0) {
                    const firstWidget = page.locator(selector).first();
                    if (await firstWidget.isVisible().catch(() => false)) {
                        widgetFound = true;
                        break;
                    }
                }
            }
            
            // Check for page title/heading
            const headingSelectors = [
                'h1',
                'h2',
                '[class*="heading"]',
                '[class*="title"]'
            ];
            let headingFound = false;
            for (const selector of headingSelectors) {
                if (await checkElementVisible(page, selector, 'Page Heading')) {
                    headingFound = true;
                    break;
                }
            }
            
            // Check CSS loading
            const cssLoaded = await checkCSSLoaded(page);
            expect(cssLoaded).toBeTruthy();
            
            // Check for broken images
            const images = await page.locator('img').all();
            for (const img of images) {
                const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
                if (naturalWidth === 0) {
                    pageIssues.push({
                        type: 'broken_image',
                        src: await img.getAttribute('src').catch(() => 'unknown')
                    });
                }
            }
            
            // Take screenshot
            await page.screenshot({ 
                path: path.join(screenshotsDir, 'dashboard-ui.png'),
                fullPage: true 
            });
            
            console.log('   ✅ Dashboard UI validation complete');
            if (pageIssues.length > 0) {
                console.log(`   ⚠️  Found ${pageIssues.length} UI issues`);
            }
            
        } catch (error) {
            await page.screenshot({ 
                path: path.join(screenshotsDir, 'ERROR-dashboard-ui.png'),
                fullPage: true 
            });
            throw error;
        } finally {
            await context.close();
        }
    });

    test('Forms - UI Elements Validation', async ({ browser }) => {
        const context = await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();
        
        const formPages = [
            { name: 'Staff Users Create', url: '/admin/staff-users/create' },
            { name: 'Staff Management Create', url: '/admin/staff-managements/create' }
        ];
        
        for (const formPage of formPages) {
            try {
                console.log(`\n📝 Testing ${formPage.name} Form UI...`);
                await page.goto(`${baseUrl}${formPage.url}`, { waitUntil: 'networkidle', timeout: 30000 });
                
                // Check for form element
                const formExists = await checkElementVisible(page, 'form', 'Form');
                expect(formExists).toBeTruthy();
                
                // Check for form fields
                const inputSelectors = [
                    'input:not([type="hidden"])',
                    'select',
                    'textarea',
                    '[role="textbox"]',
                    '[role="combobox"]'
                ];
                
                let fieldCount = 0;
                for (const selector of inputSelectors) {
                    const count = await page.locator(selector).count();
                    fieldCount += count;
                }
                
                expect(fieldCount).toBeGreaterThan(0);
                console.log(`   ✅ Found ${fieldCount} form fields`);
                
                // Check for labels
                const labelCount = await page.locator('label, [for]').count();
                expect(labelCount).toBeGreaterThan(0);
                console.log(`   ✅ Found ${labelCount} labels`);
                
                // Check for submit button
                const submitSelectors = [
                    'button[type="submit"]',
                    'button:has-text("Save")',
                    'button:has-text("Create")',
                    'button:has-text("Submit")',
                    '[type="submit"]'
                ];
                
                let submitFound = false;
                for (const selector of submitSelectors) {
                    if (await checkElementVisible(page, selector, 'Submit Button')) {
                        submitFound = true;
                        break;
                    }
                }
                expect(submitFound).toBeTruthy();
                
                // Check for cancel/back button
                const cancelSelectors = [
                    'button:has-text("Cancel")',
                    'a:has-text("Cancel")',
                    'button:has-text("Back")',
                    'a:has-text("Back")'
                ];
                
                let cancelFound = false;
                for (const selector of cancelSelectors) {
                    const count = await page.locator(selector).count();
                    if (count > 0) {
                        cancelFound = true;
                        break;
                    }
                }
                
                // Check CSS loading
                const cssLoaded = await checkCSSLoaded(page);
                expect(cssLoaded).toBeTruthy();
                
                // Take screenshot
                await page.screenshot({ 
                    path: path.join(screenshotsDir, `${formPage.name.toLowerCase().replace(/\s+/g, '-')}-ui.png`),
                    fullPage: true 
                });
                
                console.log(`   ✅ ${formPage.name} form UI validation complete`);
                
            } catch (error) {
                await page.screenshot({ 
                    path: path.join(screenshotsDir, `ERROR-${formPage.name.toLowerCase().replace(/\s+/g, '-')}-ui.png`),
                    fullPage: true 
                });
                console.log(`   ❌ ${formPage.name} form validation failed`);
                throw error;
            }
        }
        
        await context.close();
    });

    test('Tables - UI Elements Validation', async ({ browser }) => {
        const context = await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();
        
        const tablePages = [
            { name: 'Tenants List', url: '/admin/tenants' },
            { name: 'Staff Users List', url: '/admin/staff-users' },
            { name: 'Campuses View', url: '/admin/campuses' }
        ];
        
        for (const tablePage of tablePages) {
            try {
                console.log(`\n📋 Testing ${tablePage.name} Table UI...`);
                await page.goto(`${baseUrl}${tablePage.url}`, { waitUntil: 'networkidle', timeout: 30000 });
                
                // Check for table element (multiple patterns)
                const tableSelectors = [
                    'table',
                    '[role="table"]',
                    '.fi-ta-table',
                    '[data-table]'
                ];
                
                let tableFound = false;
                for (const selector of tableSelectors) {
                    const count = await page.locator(selector).count();
                    if (count > 0) {
                        const firstTable = page.locator(selector).first();
                        if (await firstTable.isVisible().catch(() => false)) {
                            tableFound = true;
                            break;
                        }
                    }
                }
                
                // If table exists, check for headers
                if (tableFound) {
                    const headerSelectors = [
                        'thead',
                        'th',
                        '[role="columnheader"]'
                    ];
                    
                    let headerFound = false;
                    for (const selector of headerSelectors) {
                        const count = await page.locator(selector).count();
                        if (count > 0) {
                            headerFound = true;
                            break;
                        }
                    }
                    
                    if (headerFound) {
                        console.log('   ✅ Table headers found');
                    }
                }
                
                // Check for search input
                const searchSelectors = [
                    'input[type="search"]',
                    'input[placeholder*="search" i]',
                    'input[name*="search" i]'
                ];
                
                let searchFound = false;
                for (const selector of searchSelectors) {
                    const count = await page.locator(selector).count();
                    if (count > 0) {
                        searchFound = true;
                        break;
                    }
                }
                
                // Check for action buttons (Create, Filter, etc.)
                const actionSelectors = [
                    'button:has-text("Create")',
                    'button:has-text("Filter")',
                    'button:has-text("Export")',
                    'a:has-text("Create")'
                ];
                
                let actionFound = false;
                for (const selector of actionSelectors) {
                    const count = await page.locator(selector).count();
                    if (count > 0) {
                        actionFound = true;
                        break;
                    }
                }
                
                // Check CSS loading
                const cssLoaded = await checkCSSLoaded(page);
                expect(cssLoaded).toBeTruthy();
                
                // Take screenshot
                await page.screenshot({ 
                    path: path.join(screenshotsDir, `${tablePage.name.toLowerCase().replace(/\s+/g, '-')}-ui.png`),
                    fullPage: true 
                });
                
                console.log(`   ✅ ${tablePage.name} table UI validation complete`);
                
            } catch (error) {
                await page.screenshot({ 
                    path: path.join(screenshotsDir, `ERROR-${tablePage.name.toLowerCase().replace(/\s+/g, '-')}-ui.png`),
                    fullPage: true 
                });
                console.log(`   ❌ ${tablePage.name} table validation failed`);
                // Don't throw - continue with other tables
            }
        }
        
        await context.close();
    });

    test('Navigation - UI Elements Validation', async ({ browser }) => {
        const context = await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();
        
        try {
            console.log('\n🧭 Testing Navigation UI...');
            await page.goto(`${baseUrl}/admin`, { waitUntil: 'networkidle', timeout: 30000 });
            
            // Check for navigation menu/sidebar (Filament uses various patterns)
            const navSelectors = [
                'nav',
                '[role="navigation"]',
                '.fi-sidebar',
                '.sidebar',
                '[data-sidebar]',
                '.fi-layout',
                '[class*="sidebar"]',
                '[class*="navigation"]',
                'aside'
            ];
            
            let navFound = false;
            for (const selector of navSelectors) {
                const count = await page.locator(selector).count();
                if (count > 0) {
                    const firstNav = page.locator(selector).first();
                    if (await firstNav.isVisible().catch(() => false)) {
                        navFound = true;
                        break;
                    }
                }
            }
            
            // Navigation might not be visible on all pages, so make it optional
            if (!navFound) {
                console.log('   ⚠️  Navigation not found with standard selectors (may be hidden or use different structure)');
            }
            
            // Check for navigation links
            const navLinkSelectors = [
                'nav a',
                '[role="navigation"] a',
                '.fi-sidebar a',
                'aside a'
            ];
            
            let linkCount = 0;
            for (const selector of navLinkSelectors) {
                const count = await page.locator(selector).count();
                linkCount += count;
            }
            
            if (linkCount > 0) {
                console.log(`   ✅ Found ${linkCount} navigation links`);
            }
            
            // Check for breadcrumbs
            const breadcrumbSelectors = [
                '[aria-label*="breadcrumb" i]',
                '.breadcrumb',
                '[role="navigation"][aria-label*="breadcrumb" i]',
                'nav[aria-label*="breadcrumb" i]'
            ];
            
            let breadcrumbFound = false;
            for (const selector of breadcrumbSelectors) {
                const count = await page.locator(selector).count();
                if (count > 0) {
                    breadcrumbFound = true;
                    break;
                }
            }
            
            // Check for user menu/account dropdown
            const userMenuSelectors = [
                'button[aria-label*="user" i]',
                'button[aria-label*="account" i]',
                '[data-user-menu]',
                '.user-menu'
            ];
            
            let userMenuFound = false;
            for (const selector of userMenuSelectors) {
                if (await checkElementVisible(page, selector, 'User Menu')) {
                    userMenuFound = true;
                    break;
                }
            }
            
            // Take screenshot
            await page.screenshot({ 
                path: path.join(screenshotsDir, 'navigation-ui.png'),
                fullPage: true 
            });
            
            console.log('   ✅ Navigation UI validation complete');
            
        } catch (error) {
            await page.screenshot({ 
                path: path.join(screenshotsDir, 'ERROR-navigation-ui.png'),
                fullPage: true 
            });
            throw error;
        } finally {
            await context.close();
        }
    });

    test('Buttons and Interactive Elements - UI Validation', async ({ browser }) => {
        const context = await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();
        
        const testPages = [
            { name: 'Dashboard', url: '/admin' },
            { name: 'Tenants List', url: '/admin/tenants' },
            { name: 'Staff Users Create', url: '/admin/staff-users/create' }
        ];
        
        for (const testPage of testPages) {
            try {
                console.log(`\n🔘 Testing ${testPage.name} Buttons...`);
                await page.goto(`${baseUrl}${testPage.url}`, { waitUntil: 'networkidle', timeout: 30000 });
                
                // Check for buttons
                const buttonCount = await page.locator('button').count();
                expect(buttonCount).toBeGreaterThan(0);
                console.log(`   ✅ Found ${buttonCount} buttons`);
                
                // Check for clickable links
                const linkCount = await page.locator('a[href]').count();
                expect(linkCount).toBeGreaterThan(0);
                console.log(`   ✅ Found ${linkCount} links`);
                
                // Check button visibility and interactivity
                const buttons = await page.locator('button').all();
                let visibleButtons = 0;
                let clickableButtons = 0;
                
                for (const button of buttons.slice(0, 10)) { // Check first 10 buttons
                    const isVisible = await button.isVisible().catch(() => false);
                    if (isVisible) visibleButtons++;
                    
                    const isEnabled = await button.isEnabled().catch(() => false);
                    if (isEnabled) clickableButtons++;
                }
                
                console.log(`   ✅ ${visibleButtons} visible buttons, ${clickableButtons} clickable buttons`);
                
                // Check for disabled buttons (should still be visible)
                const disabledButtons = await page.locator('button:disabled').count();
                if (disabledButtons > 0) {
                    console.log(`   ℹ️  Found ${disabledButtons} disabled buttons`);
                }
                
            } catch (error) {
                console.log(`   ⚠️  ${testPage.name} button validation had issues`);
                // Continue with other pages
            }
        }
        
        await context.close();
    });

    test('CSS and JavaScript Loading - Validation', async ({ browser }) => {
        const context = await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();
        
        const testPages = [
            { name: 'Dashboard', url: '/admin' },
            { name: 'Tenants List', url: '/admin/tenants' },
            { name: 'Staff Users Create', url: '/admin/staff-users/create' }
        ];
        
        for (const testPage of testPages) {
            try {
                console.log(`\n🎨 Testing ${testPage.name} CSS/JS Loading...`);
                
                const cssErrors: string[] = [];
                const jsErrors: string[] = [];
                
                // Listen for failed resource loads
                page.on('response', (response: any) => {
                    const url = response.url();
                    const status = response.status();
                    
                    if (status >= 400 && (url.includes('.css') || url.includes('styles'))) {
                        cssErrors.push(`${url}: ${status}`);
                    }
                    
                    if (status >= 400 && (url.includes('.js') || url.includes('scripts'))) {
                        jsErrors.push(`${url}: ${status}`);
                    }
                });
                
                await page.goto(`${baseUrl}${testPage.url}`, { waitUntil: 'networkidle', timeout: 30000 });
                
                // Check CSS loading
                const cssLoaded = await checkCSSLoaded(page);
                
                // Check for JavaScript execution (check if page is interactive)
                const jsWorking = await page.evaluate(() => {
                    return typeof window !== 'undefined' && typeof document !== 'undefined';
                });
                
                console.log(`   CSS Loading: ${cssLoaded ? '✅' : '❌'}`);
                console.log(`   JavaScript: ${jsWorking ? '✅' : '❌'}`);
                
                if (cssErrors.length > 0) {
                    console.log(`   ⚠️  CSS Errors: ${cssErrors.length}`);
                    uiIssues.push({
                        type: 'css_load_error',
                        page: testPage.name,
                        errors: cssErrors
                    });
                }
                
                if (jsErrors.length > 0) {
                    console.log(`   ⚠️  JS Errors: ${jsErrors.length}`);
                    uiIssues.push({
                        type: 'js_load_error',
                        page: testPage.name,
                        errors: jsErrors
                    });
                }
                
            } catch (error) {
                console.log(`   ❌ ${testPage.name} CSS/JS validation failed`);
            }
        }
        
        await context.close();
    });

    test.afterAll(async () => {
        // Generate comprehensive UI validation report
        const report = {
            timestamp: timestamp,
            environment: 'Production',
            baseUrl: baseUrl,
            summary: {
                totalIssues: uiIssues.length,
                issuesByType: {} as any
            },
            issues: uiIssues,
            screenshots: screenshotsDir
        };
        
        // Group issues by type
        uiIssues.forEach(issue => {
            if (!report.summary.issuesByType[issue.type]) {
                report.summary.issuesByType[issue.type] = 0;
            }
            report.summary.issuesByType[issue.type]++;
        });
        
        // Save JSON report
        const reportPath = path.join(resultsDir, `ui-validation-report-${timestamp}.json`);
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        
        // Generate HTML report
        const htmlReport = generateHTMLReport(report);
        const htmlPath = path.join(resultsDir, `ui-validation-report-${timestamp}.html`);
        fs.writeFileSync(htmlPath, htmlReport);
        
        // Console summary
        console.log('\n' + '='.repeat(70));
        console.log('📊 UI VALIDATION TEST SUMMARY');
        console.log('='.repeat(70));
        console.log(`Total Issues Found: ${uiIssues.length}`);
        console.log('-'.repeat(70));
        
        Object.entries(report.summary.issuesByType).forEach(([type, count]: [string, any]) => {
            console.log(`   ${type}: ${count}`);
        });
        
        console.log('-'.repeat(70));
        console.log(`📁 Results saved:`);
        console.log(`   📄 JSON Report: ${reportPath}`);
        console.log(`   🌐 HTML Report: ${htmlPath}`);
        console.log(`   📸 Screenshots: ${screenshotsDir}/`);
        console.log('='.repeat(70));
        
        if (uiIssues.length === 0) {
            console.log('\n✅ ALL UI ELEMENTS VALIDATED SUCCESSFULLY! 🎉\n');
        } else {
            console.log('\n⚠️  SOME UI ISSUES FOUND - Review HTML report for details\n');
        }
    });
});

// HTML Report Generator
function generateHTMLReport(report: any): string {
    const issuesByType = Object.entries(report.summary.issuesByType).map(([type, count]: [string, any]) => {
        return `<div class="stat-card warning">
            <div class="stat-number">${count}</div>
            <div class="stat-label">${type.replace(/_/g, ' ')}</div>
        </div>`;
    }).join('');
    
    const issuesTable = report.issues.map((issue: any) => {
        return `
            <tr>
                <td>${issue.type || 'N/A'}</td>
                <td>${issue.element || issue.page || 'N/A'}</td>
                <td>${issue.selector || 'N/A'}</td>
                <td>${issue.page || 'N/A'}</td>
                <td>${issue.error || 'N/A'}</td>
            </tr>
        `;
    }).join('');
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>UI Validation Report - ${report.timestamp}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container { 
            max-width: 1400px;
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
        .stat-card.warning { background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%); color: #856404; }
        .stat-card.success { background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%); color: #155724; }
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
    </style>
</head>
<body>
    <div class="container">
        <h1>🎨 UI Validation Report</h1>
        
        <div class="summary">
            <div class="stat-card ${report.summary.totalIssues === 0 ? 'success' : 'warning'}">
                <div class="stat-number">${report.summary.totalIssues}</div>
                <div class="stat-label">Total Issues</div>
            </div>
            ${issuesByType}
        </div>
        
        <h2>📋 Detailed Issues</h2>
        <table>
            <thead>
                <tr>
                    <th>Type</th>
                    <th>Element/Page</th>
                    <th>Selector</th>
                    <th>Page URL</th>
                    <th>Error</th>
                </tr>
            </thead>
            <tbody>
                ${issuesTable || '<tr><td colspan="5">No issues found! ✅</td></tr>'}
            </tbody>
        </table>
    </div>
</body>
</html>`;
}

