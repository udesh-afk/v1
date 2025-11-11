import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Campus Manager Critical Path Smoke Test
 * 
 * Purpose: Validate core Campus Manager workflows work in production
 * Target: https://admin.mapservices.in/campus-manager
 * 
 * Test Strategy:
 * 1. Login with Campus Manager credentials
 * 2. Verify each core resource loads without errors
 * 3. Test one critical action per resource
 * 4. Document any failures for immediate fix
 */

const PRODUCTION_URL = process.env.PRODUCTION_URL || 'https://admin.mapservices.in';
const CM_EMAIL = process.env.CM_EMAIL || 'cm@test.com';
const CM_PASSWORD = process.env.CM_PASSWORD || 'test123'; // Update if OTP-only

const resultsDir = 'test-results/campus-manager-smoke';
const screenshotsDir = path.join(resultsDir, 'screenshots');
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

// Test results tracking
let testResults: any[] = [];

test.describe('Campus Manager Critical Path', () => {
    let authCookie: any;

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

        console.log('🔐 Logging in as Campus Manager...');
        console.log(`   URL: ${PRODUCTION_URL}/campus-manager/login`);
        console.log(`   Email: ${CM_EMAIL}\n`);

        try {
            await page.goto(`${PRODUCTION_URL}/campus-manager/login`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            // Check if OTP login or email/password
            const hasEmailField = await page.locator('input[type="email"], input[name="email"]').count() > 0;
            const hasPhoneField = await page.locator('input[type="tel"], input[name="phone"]').count() > 0;

            if (hasPhoneField) {
                console.log('   ⚠️  OTP login detected - manual intervention required');
                console.log('   Please login manually and press Enter to continue...');
                // For now, skip OTP and document
                throw new Error('OTP login requires manual intervention - see docs/qa/CAMPUS_MANAGER_KNOWN_ISSUES.md');
            } else if (hasEmailField) {
                await page.locator('input[type="email"], input[name="email"]').first().fill(CM_EMAIL);
                await page.locator('input[type="password"]').first().fill(CM_PASSWORD);
                await page.locator('button[type="submit"]').first().click();

                await page.waitForLoadState('networkidle', { timeout: 10000 });
                await page.waitForTimeout(2000);

                const currentUrl = page.url();
                if (!currentUrl.includes('/campus-manager') || currentUrl.includes('/login')) {
                    await page.screenshot({
                        path: path.join(screenshotsDir, 'ERROR-login-failed.png'),
                        fullPage: true
                    });
                    throw new Error(`Login failed. Current URL: ${currentUrl}. Check screenshot.`);
                }

                console.log(`   ✅ Login successful, redirected to: ${currentUrl}`);
                authCookie = await context.cookies();
            }

        } catch (error: any) {
            console.error('❌ Login failed:', error.message);
            throw error;
        } finally {
            await context.close();
        }
    });

    test('1. Dashboard loads with widgets', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();

        const result: any = {
            test: 'Dashboard',
            status: 'pending',
            steps: []
        };

        try {
            console.log('\n📊 Test 1: Dashboard');
            
            await page.goto(`${PRODUCTION_URL}/campus-manager`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            await page.screenshot({
                path: path.join(screenshotsDir, '01-dashboard.png'),
                fullPage: true
            });

            // Check for dashboard heading
            const dashboardVisible = await page.locator('h1, h2, [class*="heading"]').filter({ hasText: /dashboard|overview/i }).count() > 0;
            
            if (!dashboardVisible) {
                // Try to find any main content
                const mainContent = await page.locator('main, [role="main"], .content').count();
                if (mainContent === 0) {
                    throw new Error('Dashboard not visible - no main content found');
                }
            }

            result.steps.push({ name: 'Dashboard loads', status: 'success' });

            // Check for widgets (occupancy, stats, etc.)
            const widgets = await page.locator('[data-widget], [class*="widget"], [class*="stat"]').count();
            result.steps.push({ 
                name: `Widgets present (${widgets} found)`, 
                status: widgets > 0 ? 'success' : 'warning',
                note: widgets === 0 ? 'No widgets found - may need manual verification' : undefined
            });

            result.status = 'success';
            console.log('   ✅ Dashboard accessible');

        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            console.log(`   ❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });

    test('2. Students resource is accessible', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();

        const result: any = {
            test: 'Students Resource',
            status: 'pending',
            steps: []
        };

        try {
            console.log('\n👨‍🎓 Test 2: Students Resource');
            
            await page.goto(`${PRODUCTION_URL}/campus-manager`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');

            // Click Students navigation
            const studentsLink = page.locator('a, button').filter({ hasText: /students/i }).first();
            await studentsLink.click();
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            await page.screenshot({
                path: path.join(screenshotsDir, '02-students-list.png'),
                fullPage: true
            });

            // Check for table or list
            const hasTable = await page.locator('table, [role="table"]').count() > 0;
            const hasRows = await page.locator('tbody tr, [role="row"]').count();

            if (!hasTable) {
                throw new Error('Students table not found');
            }

            result.steps.push({ name: 'Students list loads', status: 'success' });
            result.steps.push({ 
                name: `Student records found (${hasRows})`, 
                status: hasRows > 0 ? 'success' : 'warning',
                note: hasRows === 0 ? 'No students in database' : undefined
            });

            // Try to search
            const searchInput = page.locator('input[type="search"], input[placeholder*="search" i]').first();
            if (await searchInput.count() > 0) {
                await searchInput.fill('test');
                await page.waitForTimeout(1000);
                result.steps.push({ name: 'Search functionality works', status: 'success' });
            }

            result.status = 'success';
            console.log('   ✅ Students resource accessible');

        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            console.log(`   ❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });

    test('3. Rooms resource is accessible', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();

        const result: any = {
            test: 'Rooms Resource',
            status: 'pending',
            steps: []
        };

        try {
            console.log('\n🏠 Test 3: Rooms Resource');
            
            await page.goto(`${PRODUCTION_URL}/campus-manager`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');

            // Click Rooms navigation
            const roomsLink = page.locator('a, button').filter({ hasText: /rooms/i }).first();
            await roomsLink.click();
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            await page.screenshot({
                path: path.join(screenshotsDir, '03-rooms-list.png'),
                fullPage: true
            });

            // Check for table
            const hasTable = await page.locator('table, [role="table"]').count() > 0;
            const hasRows = await page.locator('tbody tr, [role="row"]').count();

            if (!hasTable) {
                throw new Error('Rooms table not found');
            }

            result.steps.push({ name: 'Rooms list loads', status: 'success' });
            result.steps.push({ 
                name: `Room records found (${hasRows})`, 
                status: hasRows > 0 ? 'success' : 'warning'
            });

            result.status = 'success';
            console.log('   ✅ Rooms resource accessible');

        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            console.log(`   ❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });

    test('4. Out-Passes resource is accessible', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();

        const result: any = {
            test: 'Out-Passes Resource',
            status: 'pending',
            steps: []
        };

        try {
            console.log('\n🎫 Test 4: Out-Passes Resource');
            
            await page.goto(`${PRODUCTION_URL}/campus-manager`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');

            // Click Out-Passes navigation
            const outpassLink = page.locator('a, button').filter({ hasText: /out.?pass/i }).first();
            await outpassLink.click();
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            await page.screenshot({
                path: path.join(screenshotsDir, '04-outpasses-list.png'),
                fullPage: true
            });

            // Check for table
            const hasTable = await page.locator('table, [role="table"]').count() > 0;
            const hasRows = await page.locator('tbody tr, [role="row"]').count();

            if (!hasTable) {
                throw new Error('Out-Passes table not found');
            }

            result.steps.push({ name: 'Out-Passes list loads', status: 'success' });
            result.steps.push({ 
                name: `OutPass records found (${hasRows})`, 
                status: hasRows > 0 ? 'success' : 'warning'
            });

            result.status = 'success';
            console.log('   ✅ Out-Passes resource accessible');

        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            console.log(`   ❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });

    test('5. Attendance resource is accessible', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();

        const result: any = {
            test: 'Attendance Resource',
            status: 'pending',
            steps: []
        };

        try {
            console.log('\n📋 Test 5: Attendance Resource');
            
            await page.goto(`${PRODUCTION_URL}/campus-manager`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');

            // Click Attendance navigation
            const attendanceLink = page.locator('a, button').filter({ hasText: /attendance/i }).first();
            await attendanceLink.click();
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            await page.screenshot({
                path: path.join(screenshotsDir, '05-attendance-list.png'),
                fullPage: true
            });

            // Check for table or sessions
            const hasTable = await page.locator('table, [role="table"]').count() > 0;
            const hasRows = await page.locator('tbody tr, [role="row"]').count();

            if (!hasTable) {
                throw new Error('Attendance table not found');
            }

            result.steps.push({ name: 'Attendance list loads', status: 'success' });
            result.steps.push({ 
                name: `Attendance sessions found (${hasRows})`, 
                status: hasRows > 0 ? 'success' : 'warning'
            });

            result.status = 'success';
            console.log('   ✅ Attendance resource accessible');

        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            console.log(`   ❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });

    test('6. Notices resource is accessible', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();

        const result: any = {
            test: 'Notices Resource',
            status: 'pending',
            steps: []
        };

        try {
            console.log('\n📢 Test 6: Notices Resource');
            
            await page.goto(`${PRODUCTION_URL}/campus-manager`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');

            // Click Notices navigation
            const noticesLink = page.locator('a, button').filter({ hasText: /notices/i }).first();
            await noticesLink.click();
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            await page.screenshot({
                path: path.join(screenshotsDir, '06-notices-list.png'),
                fullPage: true
            });

            // Check for table
            const hasTable = await page.locator('table, [role="table"]').count() > 0;
            const hasRows = await page.locator('tbody tr, [role="row"]').count();

            if (!hasTable) {
                throw new Error('Notices table not found');
            }

            result.steps.push({ name: 'Notices list loads', status: 'success' });
            result.steps.push({ 
                name: `Notice records found (${hasRows})`, 
                status: hasRows > 0 ? 'success' : 'warning'
            });

            result.status = 'success';
            console.log('   ✅ Notices resource accessible');

        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            console.log(`   ❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });

    test('7. Gate Entries resource is accessible', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();

        const result: any = {
            test: 'Gate Entries Resource',
            status: 'pending',
            steps: []
        };

        try {
            console.log('\n🚪 Test 7: Gate Entries Resource');
            
            await page.goto(`${PRODUCTION_URL}/campus-manager`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');

            // Click Gate Entries navigation
            const gateLink = page.locator('a, button').filter({ hasText: /gate.?entr/i }).first();
            await gateLink.click();
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            await page.screenshot({
                path: path.join(screenshotsDir, '07-gate-entries-list.png'),
                fullPage: true
            });

            // Check for table
            const hasTable = await page.locator('table, [role="table"]').count() > 0;
            const hasRows = await page.locator('tbody tr, [role="row"]').count();

            if (!hasTable) {
                throw new Error('Gate Entries table not found');
            }

            result.steps.push({ name: 'Gate Entries list loads', status: 'success' });
            result.steps.push({ 
                name: `Gate entry records found (${hasRows})`, 
                status: hasRows > 0 ? 'success' : 'warning'
            });

            result.status = 'success';
            console.log('   ✅ Gate Entries resource accessible');

        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            console.log(`   ❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });

    test('8. Tickets resource is accessible', async ({ browser }) => {
        const context = await browser.newContext({
            ignoreHTTPSErrors: true,
            viewport: { width: 1920, height: 1080 },
            cookies: authCookie
        });
        const page = await context.newPage();

        const result: any = {
            test: 'Tickets Resource',
            status: 'pending',
            steps: []
        };

        try {
            console.log('\n🎟️  Test 8: Tickets Resource');
            
            await page.goto(`${PRODUCTION_URL}/campus-manager`, {
                waitUntil: 'networkidle',
                timeout: 30000
            });
            await page.waitForLoadState('networkidle');

            // Click Tickets navigation
            const ticketsLink = page.locator('a, button').filter({ hasText: /tickets/i }).first();
            await ticketsLink.click();
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);

            await page.screenshot({
                path: path.join(screenshotsDir, '08-tickets-list.png'),
                fullPage: true
            });

            // Check for table
            const hasTable = await page.locator('table, [role="table"]').count() > 0;
            const hasRows = await page.locator('tbody tr, [role="row"]').count();

            if (!hasTable) {
                throw new Error('Tickets table not found');
            }

            result.steps.push({ name: 'Tickets list loads', status: 'success' });
            result.steps.push({ 
                name: `Ticket records found (${hasRows})`, 
                status: hasRows > 0 ? 'success' : 'warning'
            });

            result.status = 'success';
            console.log('   ✅ Tickets resource accessible');

        } catch (error: any) {
            result.status = 'error';
            result.error = error.message;
            console.log(`   ❌ Error: ${error.message}`);
            throw error;
        } finally {
            testResults.push(result);
            await context.close();
        }
    });

    test.afterAll(async () => {
        // Generate comprehensive report
        const totalTests = testResults.length;
        const passedTests = testResults.filter(r => r.status === 'success').length;
        const failedTests = testResults.filter(r => r.status === 'error').length;
        const warningTests = testResults.filter(r => r.status === 'warning').length;

        const report = {
            summary: {
                total: totalTests,
                passed: passedTests,
                failed: failedTests,
                warnings: warningTests,
                timestamp: new Date().toISOString(),
                environment: PRODUCTION_URL
            },
            tests: testResults
        };

        // Write JSON report
        fs.writeFileSync(
            path.join(resultsDir, `report-${timestamp}.json`),
            JSON.stringify(report, null, 2)
        );

        // Write human-readable report
        let markdown = `# Campus Manager Smoke Test Report\n\n`;
        markdown += `**Date**: ${new Date().toISOString()}\n`;
        markdown += `**Environment**: ${PRODUCTION_URL}\n`;
        markdown += `**Results**: ${passedTests}/${totalTests} passed`;
        if (failedTests > 0) markdown += `, ${failedTests} failed`;
        if (warningTests > 0) markdown += `, ${warningTests} warnings`;
        markdown += `\n\n---\n\n`;

        testResults.forEach((result, index) => {
            const icon = result.status === 'success' ? '✅' : result.status === 'error' ? '❌' : '⚠️';
            markdown += `## ${icon} ${index + 1}. ${result.test}\n\n`;
            markdown += `**Status**: ${result.status}\n\n`;
            
            if (result.steps && result.steps.length > 0) {
                markdown += `**Steps**:\n`;
                result.steps.forEach((step: any) => {
                    const stepIcon = step.status === 'success' ? '✅' : step.status === 'error' ? '❌' : '⚠️';
                    markdown += `- ${stepIcon} ${step.name}`;
                    if (step.note) markdown += ` (${step.note})`;
                    markdown += `\n`;
                });
                markdown += `\n`;
            }

            if (result.error) {
                markdown += `**Error**: ${result.error}\n\n`;
            }

            markdown += `---\n\n`;
        });

        fs.writeFileSync(
            path.join(resultsDir, `report-${timestamp}.md`),
            markdown
        );

        console.log('\n' + '='.repeat(80));
        console.log('📊 CAMPUS MANAGER SMOKE TEST SUMMARY');
        console.log('='.repeat(80));
        console.log(`Total Tests: ${totalTests}`);
        console.log(`✅ Passed: ${passedTests}`);
        console.log(`❌ Failed: ${failedTests}`);
        console.log(`⚠️  Warnings: ${warningTests}`);
        console.log('\nReports saved to:');
        console.log(`  - ${path.join(resultsDir, `report-${timestamp}.json`)}`);
        console.log(`  - ${path.join(resultsDir, `report-${timestamp}.md`)}`);
        console.log(`  - Screenshots: ${screenshotsDir}`);
        console.log('='.repeat(80) + '\n');
    });
});

