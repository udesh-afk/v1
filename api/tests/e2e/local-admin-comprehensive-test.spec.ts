import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * LOCAL Admin Panel Comprehensive Test
 * 
 * Tests all admin panel pages on local PostgreSQL environment
 * Run BEFORE deploying to AWS to catch issues early
 * 
 * Usage: npx playwright test tests/e2e/local-admin-comprehensive-test.spec.ts
 */

test.describe('LOCAL Admin Panel - Comprehensive Test', () => {
    let authCookie: any;
    const baseUrl = 'http://localhost:8000';
    const resultsDir = 'test-results/local-admin-panel';
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Error tracking
    const errorLog: any[] = [];
    
    test.beforeAll(async ({ browser }) => {
        // Create results directory
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }
        
        // Login once and save session
        const context = await browser.newContext({
            ignoreHTTPSErrors: false,
            viewport: { width: 1920, height: 1080 }
        });
        const page = await context.newPage();
        
        console.log('🔐 Logging in to LOCAL Admin Panel...');
        console.log(`   URL: ${baseUrl}/admin/login\n`);
        
        try {
            await page.goto(`${baseUrl}/admin/login`, { timeout: 10000 });
            await page.waitForLoadState('load');
            
            // Login with admin credentials
            await page.locator('input[type="email"], input[name="email"]').first().fill('admin@mapservices.in');
            await page.locator('input[type="password"]').first().fill('Admin@12345');
            await page.locator('button[type="submit"]').first().click();
            
            // Wait for redirect to dashboard
            await page.waitForURL('**/admin**', { timeout: 15000 });
            
            // Save cookies for reuse
            authCookie = await context.cookies();
            console.log('✅ Login successful\n');
        } catch (error: any) {
            console.error('❌ Login failed:', error.message);
            console.error('⚠️  Make sure:');
            console.error('   1. Laravel is running: php artisan serve');
            console.error('   2. Database is seeded with admin user');
            console.error('   3. Admin email: admin@mapservices.in');
            console.error('   4. Admin password: Admin@12345\n');
            throw error;
        } finally {
            await context.close();
        }
    });

    // Define all admin pages based on Filament resources
    const adminPages = [
        // Core Dashboard
        { name: 'Dashboard', url: '/admin', category: 'Core', critical: true },
        
        // Tenant Management
        { name: 'Tenants List', url: '/admin/admin/tenants', category: 'Tenants', critical: true },
        { name: 'Tenant Create', url: '/admin/admin/tenants/create', category: 'Tenants', critical: true },
        
        // Campus Management (View Resources)
        { name: 'Campuses View', url: '/admin/admin/campus-views', category: 'Campus', critical: false },
        
        // Hostel Management (View Resources)
        { name: 'Hostels View', url: '/admin/admin/hostel-views', category: 'Hostel', critical: false },
        
        // Student Management (View Resources)
        { name: 'Students View', url: '/admin/admin/student-views', category: 'Students', critical: false },
        
        // Staff Management
        { name: 'Staff Users List', url: '/admin/admin/staff-users', category: 'Staff', critical: true },
        { name: 'Staff Users Create', url: '/admin/admin/staff-users/create', category: 'Staff', critical: true },
        { name: 'Staff Management List', url: '/admin/admin/staff-managements', category: 'Staff', critical: true },
        { name: 'Staff Management Create', url: '/admin/admin/staff-managements/create', category: 'Staff', critical: true },
        
        // System Pages (optional - may not exist)
        { name: 'Onboarding Wizard', url: '/admin/onboarding-wizard', category: 'System', critical: false, optional: true },
        { name: 'Report Index', url: '/admin/report-index', category: 'System', critical: false, optional: true },
        { name: 'System Configuration', url: '/admin/system-configuration', category: 'System', critical: false, optional: true },
    ];

    for (const pageTest of adminPages) {
        test(`${pageTest.category} - ${pageTest.name} ${pageTest.critical ? '🔴' : '⚪'}`, async ({ browser }) => {
            const context = await browser.newContext({
                viewport: { width: 1920, height: 1080 }
            });
            await context.addCookies(authCookie);
            const page = await context.newPage();

            const pageLog: any = {
                name: pageTest.name,
                category: pageTest.category,
                url: pageTest.url,
                environment: 'LOCAL',
                critical: pageTest.critical,
                optional: pageTest.optional || false,
                timestamp: new Date().toISOString(),
                status: 'pending',
                httpStatus: null,
                errors: [],
                warnings: [],
                consoleErrors: []
            };

            try {
                console.log(`\n📄 Testing: ${pageTest.category} - ${pageTest.name}`);
                console.log(`   URL: ${baseUrl}${pageTest.url}`);
                console.log(`   Critical: ${pageTest.critical ? 'YES 🔴' : 'NO ⚪'}`);

                // Listen for console errors
                page.on('console', msg => {
                    if (msg.type() === 'error') {
                        const errorText = msg.text();
                        pageLog.consoleErrors.push(errorText);
                        console.log(`   ⚠️  Console Error: ${errorText.substring(0, 100)}`);
                    }
                });

                // Listen for page errors
                page.on('pageerror', error => {
                    pageLog.errors.push(error.message);
                    console.log(`   ❌ Page Error: ${error.message.substring(0, 100)}`);
                });

                // Navigate and capture response
                const response = await page.goto(`${baseUrl}${pageTest.url}`, {
                    waitUntil: 'networkidle',
                    timeout: 30000
                });
                
                const httpStatus = response?.status() || 0;
                pageLog.httpStatus = httpStatus;

                // Take full page screenshot
                const screenshotPath = path.join(
                    resultsDir, 
                    `${pageTest.category.toLowerCase()}-${pageTest.name.toLowerCase().replace(/\s+/g, '-')}.png`
                );
                await page.screenshot({ 
                    path: screenshotPath,
                    fullPage: true 
                });
                pageLog.screenshot = screenshotPath;

                // Get page content for error detection
                const bodyText = await page.textContent('body') || '';
                
                // Check for specific error patterns
                const has500 = bodyText.includes('500') || bodyText.includes('Server Error');
                const has403 = bodyText.includes('403') || bodyText.includes('Forbidden');
                const has404 = bodyText.includes('404') || bodyText.includes('Not Found');
                const hasWhoops = bodyText.includes('Whoops, something went wrong');
                const hasException = bodyText.includes('Exception') || bodyText.includes('Error at');
                
                // Determine status
                if (pageTest.optional && (httpStatus === 404 || has404)) {
                    pageLog.status = 'skipped';
                    pageLog.warnings.push('Optional page - not found (expected)');
                    console.log(`   ⏭️  SKIPPED (optional): HTTP ${httpStatus}`);
                } else if (httpStatus === 500 || has500) {
                    pageLog.status = 'error_500';
                    pageLog.errors.push('500 Server Error detected');
                    console.log(`   ❌ ERROR 500: Server Error`);
                    if (pageTest.critical) {
                        expect(httpStatus, `CRITICAL PAGE: ${pageTest.name} returned 500`).not.toBe(500);
                    }
                } else if (httpStatus === 403 || has403) {
                    pageLog.status = 'error_403';
                    pageLog.errors.push('403 Forbidden detected');
                    console.log(`   ❌ ERROR 403: Forbidden`);
                    if (pageTest.critical) {
                        expect(httpStatus, `CRITICAL PAGE: ${pageTest.name} returned 403`).not.toBe(403);
                    }
                } else if (httpStatus === 404 || has404) {
                    pageLog.status = 'error_404';
                    pageLog.errors.push('404 Not Found');
                    console.log(`   ⚠️  WARNING 404: Not Found`);
                } else if (hasWhoops || hasException) {
                    pageLog.status = 'error_exception';
                    pageLog.errors.push('Laravel exception page detected');
                    console.log(`   ❌ ERROR: Exception page detected`);
                    if (pageTest.critical) {
                        expect(hasWhoops, `CRITICAL PAGE: ${pageTest.name} has exception`).toBeFalsy();
                    }
                } else if (httpStatus >= 200 && httpStatus < 300) {
                    pageLog.status = 'success';
                    console.log(`   ✅ SUCCESS: HTTP ${httpStatus}`);
                    expect(httpStatus).toBeGreaterThanOrEqual(200);
                    expect(httpStatus).toBeLessThan(300);
                } else {
                    pageLog.status = 'warning';
                    pageLog.warnings.push(`Unexpected HTTP status: ${httpStatus}`);
                    console.log(`   ⚠️  WARNING: HTTP ${httpStatus}`);
                }

            } catch (error: any) {
                pageLog.status = 'exception';
                pageLog.errors.push(error.message);
                console.log(`   💥 EXCEPTION: ${error.message}`);
                
                // Still take screenshot on error
                try {
                    const errorScreenshotPath = path.join(
                        resultsDir, 
                        `ERROR-${pageTest.category.toLowerCase()}-${pageTest.name.toLowerCase().replace(/\s+/g, '-')}.png`
                    );
                    await page.screenshot({ 
                        path: errorScreenshotPath,
                        fullPage: true 
                    });
                    pageLog.screenshot = errorScreenshotPath;
                } catch (screenshotError) {
                    // Ignore screenshot errors
                }
                
                // Fail the test if it's critical
                if (pageTest.critical) {
                    throw error;
                }
            } finally {
                errorLog.push(pageLog);
                await context.close();
            }
        });
    }

    test.afterAll(async () => {
        // Generate comprehensive report
        const report = {
            environment: 'LOCAL',
            testRun: {
                timestamp: timestamp,
                baseUrl: baseUrl,
                totalPages: adminPages.length,
                criticalPages: adminPages.filter(p => p.critical).length,
                optionalPages: adminPages.filter(p => p.optional).length,
            },
            summary: {
                success: errorLog.filter(p => p.status === 'success').length,
                error_500: errorLog.filter(p => p.status === 'error_500').length,
                error_403: errorLog.filter(p => p.status === 'error_403').length,
                error_404: errorLog.filter(p => p.status === 'error_404').length,
                exceptions: errorLog.filter(p => p.status === 'exception').length,
                warnings: errorLog.filter(p => p.status === 'warning').length,
                skipped: errorLog.filter(p => p.status === 'skipped').length,
            },
            criticalStatus: {
                total: errorLog.filter(p => p.critical).length,
                success: errorLog.filter(p => p.critical && p.status === 'success').length,
                failed: errorLog.filter(p => p.critical && (p.status.includes('error') || p.status === 'exception')).length,
            },
            detailedResults: errorLog,
            byCategory: {} as any
        };

        // Group by category
        const categories = [...new Set(adminPages.map(p => p.category))];
        categories.forEach(category => {
            const categoryResults = errorLog.filter(p => p.category === category);
            report.byCategory[category] = {
                total: categoryResults.length,
                success: categoryResults.filter(p => p.status === 'success').length,
                errors: categoryResults.filter(p => p.status.includes('error')).length,
                exceptions: categoryResults.filter(p => p.status === 'exception').length,
            };
        });

        // Save JSON report
        const reportPath = path.join(resultsDir, `local-test-report-${timestamp}.json`);
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

        // Generate HTML summary
        const htmlReport = generateHTMLReport(report);
        const htmlPath = path.join(resultsDir, `local-test-report-${timestamp}.html`);
        fs.writeFileSync(htmlPath, htmlReport);

        // Generate simple markdown summary
        const mdReport = generateMarkdownReport(report);
        const mdPath = path.join(resultsDir, `local-test-report-${timestamp}.md`);
        fs.writeFileSync(mdPath, mdReport);

        // Console summary
        console.log('\n' + '='.repeat(70));
        console.log('📊 LOCAL TEST SUMMARY - Admin Panel');
        console.log('='.repeat(70));
        console.log(`Environment:    LOCAL (http://localhost:8000)`);
        console.log(`Timestamp:      ${new Date().toISOString()}`);
        console.log(`Total Pages:    ${adminPages.length}`);
        console.log('-'.repeat(70));
        console.log(`✅ Success:     ${report.summary.success}/${adminPages.length}`);
        console.log(`❌ 500 Errors:  ${report.summary.error_500} ${report.summary.error_500 > 0 ? '⚠️  NEEDS FIX!' : ''}`);
        console.log(`❌ 403 Errors:  ${report.summary.error_403} ${report.summary.error_403 > 0 ? '⚠️  NEEDS FIX!' : ''}`);
        console.log(`⚠️  404 Errors:  ${report.summary.error_404}`);
        console.log(`💥 Exceptions:  ${report.summary.exceptions} ${report.summary.exceptions > 0 ? '⚠️  NEEDS FIX!' : ''}`);
        console.log(`⚠️  Warnings:    ${report.summary.warnings}`);
        console.log(`⏭️  Skipped:     ${report.summary.skipped} (optional pages)`);
        console.log('-'.repeat(70));
        console.log(`🔴 Critical Pages: ${report.criticalStatus.success}/${report.criticalStatus.total} passing`);
        console.log('='.repeat(70));
        console.log(`\n📁 Results saved:`);
        console.log(`   📄 JSON Report: ${reportPath}`);
        console.log(`   🌐 HTML Report: ${htmlPath}`);
        console.log(`   📝 MD Report:   ${mdPath}`);
        console.log(`   📸 Screenshots: ${resultsDir}/`);
        console.log('='.repeat(70));

        // Determine if ready for AWS
        const totalErrors = report.summary.error_500 + report.summary.error_403 + report.summary.exceptions;
        const criticalPassing = report.criticalStatus.success === report.criticalStatus.total;
        
        if (totalErrors === 0 && criticalPassing) {
            console.log('\n✅ ALL TESTS PASSED! Ready to deploy to AWS! 🚀\n');
        } else {
            console.log('\n⚠️  ISSUES FOUND! Fix errors before deploying to AWS.\n');
            console.log('📋 Next steps:');
            console.log('   1. Check Laravel logs: tail -f api/storage/logs/laravel.log');
            console.log('   2. Review screenshots in: ' + resultsDir);
            console.log('   3. Fix the issues');
            console.log('   4. Re-run this test');
            console.log('   5. Deploy to AWS only when all tests pass\n');
        }
    });
});

function generateHTMLReport(report: any): string {
    const passRate = ((report.summary.success / report.testRun.totalPages) * 100).toFixed(1);
    const criticalPassRate = report.criticalStatus.total > 0 
        ? ((report.criticalStatus.success / report.criticalStatus.total) * 100).toFixed(1)
        : '100.0';
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Local Admin Panel Test Report - ${report.testRun.timestamp}</title>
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
        .header-info {
            background: #f7fafc;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #667eea;
        }
        .header-info p {
            margin: 8px 0;
            color: #4a5568;
            font-size: 1.1em;
        }
        .header-info strong { color: #2d3748; }
        .summary { 
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 20px;
            margin: 30px 0;
        }
        .stat-card { 
            padding: 25px;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            transition: transform 0.2s;
        }
        .stat-card:hover { transform: translateY(-5px); }
        .success { background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%); color: #155724; }
        .error { background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%); color: #721c24; }
        .warning { background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%); color: #856404; }
        .info { background: linear-gradient(135deg, #d1ecf1 0%, #bee5eb 100%); color: #0c5460; }
        .neutral { background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e0 100%); color: #2d3748; }
        .stat-number { 
            font-size: 3em;
            font-weight: bold;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
        }
        .stat-label { 
            font-size: 1em;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .critical-section {
            background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
            padding: 25px;
            border-radius: 12px;
            margin: 30px 0;
            border-left: 6px solid #fc8181;
        }
        .critical-section h2 {
            color: #742a2a;
            margin-bottom: 15px;
        }
        .category-summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .category-card {
            padding: 20px;
            background: white;
            border-radius: 8px;
            border-left: 4px solid #667eea;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        table { 
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            border-radius: 8px;
            overflow: hidden;
        }
        th, td { 
            padding: 16px;
            text-align: left;
            border-bottom: 1px solid #e2e8f0;
        }
        th { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            font-weight: 600;
            text-transform: uppercase;
            font-size: 0.85em;
            letter-spacing: 1px;
        }
        tr:hover { background: #f7fafc; }
        tr:last-child td { border-bottom: none; }
        .status-badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 0.85em;
            text-transform: uppercase;
        }
        .status-success { background: #c6f6d5; color: #22543d; }
        .status-error { background: #fed7d7; color: #742a2a; }
        .status-warning { background: #feebc8; color: #7c2d12; }
        .status-skipped { background: #e2e8f0; color: #2d3748; }
        .critical-badge {
            display: inline-block;
            padding: 4px 8px;
            background: #fc8181;
            color: white;
            border-radius: 4px;
            font-size: 0.75em;
            font-weight: bold;
            margin-left: 8px;
        }
        .screenshot-link {
            color: #667eea;
            text-decoration: none;
            font-weight: 600;
        }
        .screenshot-link:hover {
            text-decoration: underline;
        }
        .error-list {
            background: #fff5f5;
            padding: 10px;
            border-radius: 4px;
            color: #742a2a;
            font-size: 0.9em;
            max-height: 100px;
            overflow-y: auto;
        }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e2e8f0;
            text-align: center;
            color: #718096;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 Local Admin Panel Test Report</h1>
        
        <div class="header-info">
            <p><strong>Environment:</strong> ${report.environment}</p>
            <p><strong>Base URL:</strong> ${report.testRun.baseUrl}</p>
            <p><strong>Test Run:</strong> ${report.testRun.timestamp}</p>
            <p><strong>Total Pages Tested:</strong> ${report.testRun.totalPages} (${report.testRun.criticalPages} critical, ${report.testRun.optionalPages} optional)</p>
            <p><strong>Pass Rate:</strong> ${passRate}%</p>
        </div>
        
        <div class="summary">
            <div class="stat-card success">
                <div class="stat-number">${report.summary.success}</div>
                <div class="stat-label">✅ Passed</div>
            </div>
            <div class="stat-card error">
                <div class="stat-number">${report.summary.error_500}</div>
                <div class="stat-label">❌ 500 Errors</div>
            </div>
            <div class="stat-card error">
                <div class="stat-number">${report.summary.error_403}</div>
                <div class="stat-label">❌ 403 Errors</div>
            </div>
            <div class="stat-card warning">
                <div class="stat-number">${report.summary.error_404}</div>
                <div class="stat-label">⚠️ 404 Errors</div>
            </div>
            <div class="stat-card error">
                <div class="stat-number">${report.summary.exceptions}</div>
                <div class="stat-label">💥 Exceptions</div>
            </div>
            <div class="stat-card neutral">
                <div class="stat-number">${report.summary.skipped}</div>
                <div class="stat-label">⏭️ Skipped</div>
            </div>
        </div>
        
        <div class="critical-section">
            <h2>🔴 Critical Pages Status</h2>
            <p style="font-size: 1.2em; margin-top: 10px;">
                <strong>${report.criticalStatus.success}/${report.criticalStatus.total}</strong> critical pages passing
                <strong style="margin-left: 20px;">(${criticalPassRate}%)</strong>
            </p>
            ${report.criticalStatus.failed > 0 ? 
                `<p style="color: #742a2a; margin-top: 10px; font-weight: bold;">
                    ⚠️ ${report.criticalStatus.failed} critical page(s) failing - must be fixed before AWS deployment!
                </p>` : 
                `<p style="color: #22543d; margin-top: 10px; font-weight: bold;">
                    ✅ All critical pages passing - ready for AWS deployment!
                </p>`
            }
        </div>
        
        <h2 style="margin: 30px 0 20px 0; color: #2d3748;">📊 Results by Category</h2>
        <div class="category-summary">
            ${Object.entries(report.byCategory).map(([category, stats]: [string, any]) => `
                <div class="category-card">
                    <h3 style="color: #667eea; margin-bottom: 10px;">${category}</h3>
                    <p><strong>Total:</strong> ${stats.total}</p>
                    <p style="color: #22543d;"><strong>✅ Success:</strong> ${stats.success}</p>
                    <p style="color: #742a2a;"><strong>❌ Errors:</strong> ${stats.errors + stats.exceptions}</p>
                </div>
            `).join('')}
        </div>
        
        <h2 style="margin: 30px 0 20px 0; color: #2d3748;">📋 Detailed Test Results</h2>
        <table>
            <thead>
                <tr>
                    <th>Page Name</th>
                    <th>Category</th>
                    <th>HTTP</th>
                    <th>Status</th>
                    <th>Issues</th>
                    <th>Screenshot</th>
                </tr>
            </thead>
            <tbody>
                ${report.detailedResults.map((result: any) => `
                    <tr>
                        <td>
                            ${result.name}
                            ${result.critical ? '<span class="critical-badge">CRITICAL</span>' : ''}
                        </td>
                        <td>${result.category}</td>
                        <td><strong>${result.httpStatus || 'N/A'}</strong></td>
                        <td>
                            <span class="status-badge status-${
                                result.status.includes('error') || result.status === 'exception' ? 'error' : 
                                result.status === 'success' ? 'success' : 
                                result.status === 'skipped' ? 'skipped' : 'warning'
                            }">
                                ${result.status.replace(/_/g, ' ')}
                            </span>
                        </td>
                        <td>
                            ${result.errors.length > 0 || result.warnings.length > 0 ? `
                                <div class="error-list">
                                    ${result.errors.map((e: string) => `<div>❌ ${e}</div>`).join('')}
                                    ${result.warnings.map((w: string) => `<div>⚠️ ${w}</div>`).join('')}
                                </div>
                            ` : '✅ None'}
                        </td>
                        <td>
                            ${result.screenshot ? 
                                `<a href="${path.basename(result.screenshot)}" class="screenshot-link" target="_blank">View →</a>` : 
                                'N/A'
                            }
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        
        <div class="footer">
            <p>Generated on ${new Date().toLocaleString()}</p>
            <p>MAP-HMS Admin Panel Testing Suite v1.0</p>
        </div>
    </div>
</body>
</html>`;
}

function generateMarkdownReport(report: any): string {
    const passRate = ((report.summary.success / report.testRun.totalPages) * 100).toFixed(1);
    
    return `# Local Admin Panel Test Report

**Environment:** ${report.environment}  
**Base URL:** ${report.testRun.baseUrl}  
**Timestamp:** ${report.testRun.timestamp}  
**Total Pages:** ${report.testRun.totalPages}  
**Pass Rate:** ${passRate}%

## Summary

| Metric | Count |
|--------|-------|
| ✅ Passed | ${report.summary.success} |
| ❌ 500 Errors | ${report.summary.error_500} |
| ❌ 403 Errors | ${report.summary.error_403} |
| ⚠️ 404 Errors | ${report.summary.error_404} |
| 💥 Exceptions | ${report.summary.exceptions} |
| ⏭️ Skipped | ${report.summary.skipped} |

## Critical Pages Status

**${report.criticalStatus.success}/${report.criticalStatus.total}** critical pages passing

${report.criticalStatus.failed > 0 ? 
    `⚠️ **${report.criticalStatus.failed} critical page(s) failing - must be fixed!**` : 
    `✅ **All critical pages passing - ready for AWS!**`
}

## Results by Category

${Object.entries(report.byCategory).map(([category, stats]: [string, any]) => 
    `- **${category}:** ${stats.success}/${stats.total} passing`
).join('\n')}

## Detailed Results

${report.detailedResults.map((result: any) => `
### ${result.name} ${result.critical ? '🔴' : '⚪'}

- **Category:** ${result.category}
- **HTTP Status:** ${result.httpStatus}
- **Status:** ${result.status}
- **Errors:** ${result.errors.length > 0 ? result.errors.join(', ') : 'None'}
- **Screenshot:** ${result.screenshot ? path.basename(result.screenshot) : 'N/A'}
`).join('\n')}

---
Generated: ${new Date().toISOString()}
`;
}

