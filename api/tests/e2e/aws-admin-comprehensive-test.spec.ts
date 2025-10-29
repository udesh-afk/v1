import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * AWS Admin Panel Comprehensive Test
 * 
 * Tests all admin panel pages on AWS production environment
 * Run AFTER local tests pass to validate deployment
 * 
 * Usage: npx playwright test tests/e2e/aws-admin-comprehensive-test.spec.ts
 */

test.describe('AWS Admin Panel - Comprehensive Test', () => {
    let authCookie: any;
    const baseUrl = 'https://app.mapservices.in';
    const resultsDir = 'test-results/aws-admin-panel';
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
        
        console.log('🔐 Logging in to AWS Admin Panel...');
        console.log(`   URL: ${baseUrl}/admin/login\n`);
        
        try {
            await page.goto(`${baseUrl}/admin/login`, { timeout: 15000 });
            await page.waitForLoadState('load');
            
            // Login with production admin credentials
            await page.locator('input[type="email"], input[name="email"]').first().fill('admin@mapservices.in');
            await page.locator('input[type="password"]').first().fill('Admin@12345');
            await page.locator('button[type="submit"]').first().click();
            
            // Wait for redirect to dashboard
            await page.waitForURL('**/admin**', { timeout: 20000 });
            
            // Save cookies for reuse
            authCookie = await context.cookies();
            console.log('✅ Login successful\n');
        } catch (error: any) {
            console.error('❌ Login failed:', error.message);
            console.error('⚠️  AWS Production Issues:');
            console.error('   1. Check if AWS instance is running');
            console.error('   2. Verify DNS: https://app.mapservices.in');
            console.error('   3. Check admin credentials are correct');
            console.error('   4. Review Laravel logs on AWS\n');
            throw error;
        } finally {
            await context.close();
        }
    });

    // Define all admin pages - same as local test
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
        
        // System Pages (optional)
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
                environment: 'AWS',
                critical: pageTest.critical,
                optional: pageTest.optional || false,
                timestamp: new Date().toISOString(),
                status: 'pending',
                httpStatus: null,
                errors: [],
                warnings: [],
                consoleErrors: [],
                responseTime: 0
            };

            const startTime = Date.now();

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
                    timeout: 45000 // Longer timeout for AWS
                });
                
                const httpStatus = response?.status() || 0;
                pageLog.httpStatus = httpStatus;
                pageLog.responseTime = Date.now() - startTime;

                console.log(`   ⏱️  Response Time: ${pageLog.responseTime}ms`);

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
                const hasCloudflare = bodyText.includes('Cloudflare');
                const hasALBError = bodyText.includes('502 Bad Gateway') || bodyText.includes('503 Service');
                
                // AWS-specific checks
                if (hasALBError) {
                    pageLog.errors.push('AWS ALB/Load Balancer error detected');
                    console.log(`   ❌ AWS ALB ERROR: Load balancer issue`);
                }
                
                if (hasCloudflare && (has500 || has403)) {
                    pageLog.errors.push('Cloudflare proxy error detected');
                    console.log(`   ❌ CLOUDFLARE ERROR`);
                }
                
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
                } else if (httpStatus === 502 || httpStatus === 503) {
                    pageLog.status = 'error_gateway';
                    pageLog.errors.push('AWS Gateway/Load Balancer error');
                    console.log(`   ❌ ERROR ${httpStatus}: Gateway Error`);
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
                    
                    // Warn on slow response times
                    if (pageLog.responseTime > 5000) {
                        pageLog.warnings.push(`Slow response time: ${pageLog.responseTime}ms`);
                        console.log(`   ⚠️  SLOW: Response took ${pageLog.responseTime}ms`);
                    }
                    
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
                pageLog.responseTime = Date.now() - startTime;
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
        // Calculate performance metrics
        const avgResponseTime = errorLog.reduce((sum, log) => sum + log.responseTime, 0) / errorLog.length;
        const slowPages = errorLog.filter(log => log.responseTime > 3000);
        
        // Generate comprehensive report
        const report = {
            environment: 'AWS',
            testRun: {
                timestamp: timestamp,
                baseUrl: baseUrl,
                totalPages: adminPages.length,
                criticalPages: adminPages.filter(p => p.critical).length,
                optionalPages: adminPages.filter(p => p.optional).length,
                avgResponseTime: Math.round(avgResponseTime),
                slowPages: slowPages.length,
            },
            summary: {
                success: errorLog.filter(p => p.status === 'success').length,
                error_500: errorLog.filter(p => p.status === 'error_500').length,
                error_403: errorLog.filter(p => p.status === 'error_403').length,
                error_404: errorLog.filter(p => p.status === 'error_404').length,
                error_gateway: errorLog.filter(p => p.status === 'error_gateway').length,
                exceptions: errorLog.filter(p => p.status === 'exception').length,
                warnings: errorLog.filter(p => p.status === 'warning').length,
                skipped: errorLog.filter(p => p.status === 'skipped').length,
            },
            criticalStatus: {
                total: errorLog.filter(p => p.critical).length,
                success: errorLog.filter(p => p.critical && p.status === 'success').length,
                failed: errorLog.filter(p => p.critical && (p.status.includes('error') || p.status === 'exception')).length,
            },
            performance: {
                avgResponseTime: Math.round(avgResponseTime),
                slowPages: slowPages.map(p => ({
                    name: p.name,
                    responseTime: p.responseTime,
                    url: p.url
                }))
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
                avgResponseTime: Math.round(
                    categoryResults.reduce((sum, r) => sum + r.responseTime, 0) / categoryResults.length
                )
            };
        });

        // Save JSON report
        const reportPath = path.join(resultsDir, `aws-test-report-${timestamp}.json`);
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

        // Generate HTML summary (reuse function from local test)
        const htmlReport = generateHTMLReport(report);
        const htmlPath = path.join(resultsDir, `aws-test-report-${timestamp}.html`);
        fs.writeFileSync(htmlPath, htmlReport);

        // Generate markdown summary
        const mdReport = generateMarkdownReport(report);
        const mdPath = path.join(resultsDir, `aws-test-report-${timestamp}.md`);
        fs.writeFileSync(mdPath, mdReport);

        // Console summary
        console.log('\n' + '='.repeat(70));
        console.log('📊 AWS PRODUCTION TEST SUMMARY - Admin Panel');
        console.log('='.repeat(70));
        console.log(`Environment:    AWS (https://app.mapservices.in)`);
        console.log(`Timestamp:      ${new Date().toISOString()}`);
        console.log(`Total Pages:    ${adminPages.length}`);
        console.log('-'.repeat(70));
        console.log(`✅ Success:     ${report.summary.success}/${adminPages.length}`);
        console.log(`❌ 500 Errors:  ${report.summary.error_500} ${report.summary.error_500 > 0 ? '⚠️  CRITICAL!' : ''}`);
        console.log(`❌ 403 Errors:  ${report.summary.error_403} ${report.summary.error_403 > 0 ? '⚠️  CRITICAL!' : ''}`);
        console.log(`❌ Gateway:     ${report.summary.error_gateway} ${report.summary.error_gateway > 0 ? '⚠️  AWS ISSUE!' : ''}`);
        console.log(`⚠️  404 Errors:  ${report.summary.error_404}`);
        console.log(`💥 Exceptions:  ${report.summary.exceptions} ${report.summary.exceptions > 0 ? '⚠️  CRITICAL!' : ''}`);
        console.log(`⚠️  Warnings:    ${report.summary.warnings}`);
        console.log(`⏭️  Skipped:     ${report.summary.skipped} (optional pages)`);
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
        console.log('='.repeat(70));
        console.log(`\n📁 Results saved:`);
        console.log(`   📄 JSON Report: ${reportPath}`);
        console.log(`   🌐 HTML Report: ${htmlPath}`);
        console.log(`   📝 MD Report:   ${mdPath}`);
        console.log(`   📸 Screenshots: ${resultsDir}/`);
        console.log('='.repeat(70));

        // Deployment assessment
        const totalErrors = report.summary.error_500 + report.summary.error_403 + 
                          report.summary.error_gateway + report.summary.exceptions;
        const criticalPassing = report.criticalStatus.success === report.criticalStatus.total;
        
        if (totalErrors === 0 && criticalPassing) {
            console.log('\n✅ AWS DEPLOYMENT VERIFIED! All systems operational! 🚀\n');
        } else if (totalErrors > 0 && report.criticalStatus.failed > 0) {
            console.log('\n❌ CRITICAL ISSUES ON AWS! Immediate action required!\n');
            console.log('📋 Action items:');
            console.log('   1. SSH to AWS: ssh -i map-hms-key.pem ec2-user@13.60.92.37');
            console.log('   2. Check logs: docker logs map-hms-app --tail 100');
            console.log('   3. Review screenshots in: ' + resultsDir);
            console.log('   4. Fix issues and redeploy');
            console.log('   5. Re-run this test\n');
        } else {
            console.log('\n⚠️  MINOR ISSUES FOUND - Review and address\n');
        }
    });
});

// Same HTML and Markdown generation functions as local test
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
    <title>AWS Admin Panel Test Report - ${report.testRun.timestamp}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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
            border-bottom: 4px solid #f5576c;
            padding-bottom: 15px;
        }
        .aws-badge {
            display: inline-block;
            background: linear-gradient(135deg, #FF9900 0%, #FF6600 100%);
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            margin-left: 10px;
            font-size: 0.6em;
        }
        .header-info {
            background: #f7fafc;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #f5576c;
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
        .performance-section {
            background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
            padding: 25px;
            border-radius: 12px;
            margin: 30px 0;
            border-left: 6px solid #0ea5e9;
        }
        .performance-section h2 {
            color: #075985;
            margin-bottom: 15px;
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
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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
            color: #f5576c;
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
        <h1>🧪 AWS Admin Panel Test Report<span class="aws-badge">☁️ AWS PRODUCTION</span></h1>
        
        <div class="header-info">
            <p><strong>Environment:</strong> ${report.environment} Production</p>
            <p><strong>Base URL:</strong> ${report.testRun.baseUrl}</p>
            <p><strong>Test Run:</strong> ${report.testRun.timestamp}</p>
            <p><strong>Total Pages Tested:</strong> ${report.testRun.totalPages} (${report.testRun.criticalPages} critical, ${report.testRun.optionalPages} optional)</p>
            <p><strong>Pass Rate:</strong> ${passRate}%</p>
        </div>
        
        <div class="performance-section">
            <h2>⏱️ Performance Metrics</h2>
            <p style="font-size: 1.2em; margin-top: 10px;">
                <strong>Average Response Time:</strong> ${report.testRun.avgResponseTime}ms
            </p>
            <p style="font-size: 1.1em; margin-top: 10px;">
                <strong>Slow Pages (&gt;3s):</strong> ${report.testRun.slowPages}
            </p>
            ${report.performance && report.performance.slowPages.length > 0 ? `
                <div style="margin-top: 15px; background: white; padding: 15px; border-radius: 8px;">
                    ${report.performance.slowPages.map((p: any) => 
                        `<div>⚠️ ${p.name}: ${p.responseTime}ms</div>`
                    ).join('')}
                </div>
            ` : ''}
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
            <div class="stat-card error">
                <div class="stat-number">${report.summary.error_gateway || 0}</div>
                <div class="stat-label">🌐 Gateway Errors</div>
            </div>
            <div class="stat-card warning">
                <div class="stat-number">${report.summary.error_404}</div>
                <div class="stat-label">⚠️ 404 Errors</div>
            </div>
            <div class="stat-card error">
                <div class="stat-number">${report.summary.exceptions}</div>
                <div class="stat-label">💥 Exceptions</div>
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
                    ⚠️ ${report.criticalStatus.failed} critical page(s) failing - immediate action required!
                </p>` : 
                `<p style="color: #22543d; margin-top: 10px; font-weight: bold;">
                    ✅ All critical pages operational on AWS!
                </p>`
            }
        </div>
        
        <h2 style="margin: 30px 0 20px 0; color: #2d3748;">📋 Detailed Test Results</h2>
        <table>
            <thead>
                <tr>
                    <th>Page Name</th>
                    <th>Category</th>
                    <th>HTTP</th>
                    <th>Time</th>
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
                        <td>${result.responseTime}ms</td>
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
            <p>MAP-HMS AWS Production Testing Suite v1.0</p>
        </div>
    </div>
</body>
</html>`;
}

function generateMarkdownReport(report: any): string {
    const passRate = ((report.summary.success / report.testRun.totalPages) * 100).toFixed(1);
    
    return `# AWS Admin Panel Test Report

**Environment:** ${report.environment} Production  
**Base URL:** ${report.testRun.baseUrl}  
**Timestamp:** ${report.testRun.timestamp}  
**Total Pages:** ${report.testRun.totalPages}  
**Pass Rate:** ${passRate}%

## Performance

- **Avg Response Time:** ${report.testRun.avgResponseTime}ms
- **Slow Pages (>3s):** ${report.testRun.slowPages}

## Summary

| Metric | Count |
|--------|-------|
| ✅ Passed | ${report.summary.success} |
| ❌ 500 Errors | ${report.summary.error_500} |
| ❌ 403 Errors | ${report.summary.error_403} |
| 🌐 Gateway Errors | ${report.summary.error_gateway || 0} |
| ⚠️ 404 Errors | ${report.summary.error_404} |
| 💥 Exceptions | ${report.summary.exceptions} |
| ⏭️ Skipped | ${report.summary.skipped} |

## Critical Pages Status

**${report.criticalStatus.success}/${report.criticalStatus.total}** critical pages passing

${report.criticalStatus.failed > 0 ? 
    `⚠️ **${report.criticalStatus.failed} critical page(s) failing!**` : 
    `✅ **All critical pages operational!**`
}

## Detailed Results

${report.detailedResults.map((result: any) => `
### ${result.name} ${result.critical ? '🔴' : '⚪'}

- **Category:** ${result.category}
- **HTTP Status:** ${result.httpStatus}
- **Response Time:** ${result.responseTime}ms
- **Status:** ${result.status}
- **Errors:** ${result.errors.length > 0 ? result.errors.join(', ') : 'None'}
`).join('\n')}

---
Generated: ${new Date().toISOString()}
`;
}

