import { test, expect } from '@playwright/test';
import { PerformanceTester } from '../utils/PerformanceTester';

test.describe('Performance Audit Tests', () => {
  const baseURL = process.env.PRODUCTION_URL ?? 'https://admin.mapservices.in';
  let performanceTester: PerformanceTester;

  test.beforeAll(() => {
    performanceTester = new PerformanceTester();
  });

  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto(`${baseURL}/admin/login`);
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    await page.locator('input[type="email"]').first().fill(process.env.ADMIN_EMAIL ?? 'superadmin@map.local');
    await page.locator('input[type="password"]').first().fill(process.env.ADMIN_PASSWORD ?? 'password');
    await page.locator('button[type="submit"]').first().click();

    await page.waitForURL('**/admin**', { timeout: 15000 });
  });

  test('Dashboard performance audit', async ({ page }) => {
    const results = await performanceTester.testPagePerformance(page, 'dashboard');

    console.log('Dashboard Performance:');
    console.log(`  Load Time: ${results.metrics.loadTime}ms`);
    console.log(`  Score: ${results.metrics.score}/100`);
    console.log(`  Requests: ${results.metrics.totalRequests}`);
    console.log(`  Transfer: ${(results.metrics.totalTransferred / 1024).toFixed(1)}KB`);

    // Performance thresholds
    expect(results.metrics.loadTime).toBeLessThan(5000); // 5 seconds
    expect(results.metrics.score).toBeGreaterThan(70); // 70+ score
    expect(results.errors.length).toBe(0); // No errors
  });

  test('Tenant management performance', async ({ page }) => {
    await page.goto(`${baseURL}/admin/tenants`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    const results = await performanceTester.testPagePerformance(page, 'tenants');

    console.log('Tenants Performance:');
    console.log(`  Load Time: ${results.metrics.loadTime}ms`);
    console.log(`  Score: ${results.metrics.score}/100`);

    expect(results.metrics.loadTime).toBeLessThan(5000);
    expect(results.metrics.score).toBeGreaterThan(70);
  });

  test('Staff management performance', async ({ page }) => {
    await page.goto(`${baseURL}/admin/staff-managements`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    const results = await performanceTester.testPagePerformance(page, 'staff-management');

    console.log('Staff Management Performance:');
    console.log(`  Load Time: ${results.metrics.loadTime}ms`);
    console.log(`  Score: ${results.metrics.score}/100`);

    expect(results.metrics.loadTime).toBeLessThan(5000);
    expect(results.metrics.score).toBeGreaterThan(70);
  });

  test('Campus view performance', async ({ page }) => {
    await page.goto(`${baseURL}/admin/campuses`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    const results = await performanceTester.testPagePerformance(page, 'campuses');

    console.log('Campuses Performance:');
    console.log(`  Load Time: ${results.metrics.loadTime}ms`);
    console.log(`  Score: ${results.metrics.score}/100`);

    expect(results.metrics.loadTime).toBeLessThan(5000);
    expect(results.metrics.score).toBeGreaterThan(70);
  });

  test('Hostel view performance', async ({ page }) => {
    await page.goto(`${baseURL}/admin/hostels`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    const results = await performanceTester.testPagePerformance(page, 'hostels');

    console.log('Hostels Performance:');
    console.log(`  Load Time: ${results.metrics.loadTime}ms`);
    console.log(`  Score: ${results.metrics.score}/100`);

    expect(results.metrics.loadTime).toBeLessThan(5000);
    expect(results.metrics.score).toBeGreaterThan(70);
  });

  test('Student view performance', async ({ page }) => {
    await page.goto(`${baseURL}/admin/students`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    const results = await performanceTester.testPagePerformance(page, 'students');

    console.log('Students Performance:');
    console.log(`  Load Time: ${results.metrics.loadTime}ms`);
    console.log(`  Score: ${results.metrics.score}/100`);

    expect(results.metrics.loadTime).toBeLessThan(5000);
    expect(results.metrics.score).toBeGreaterThan(70);
  });

  test('System configuration performance', async ({ page }) => {
    await page.goto(`${baseURL}/admin/system-configuration`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    const results = await performanceTester.testPagePerformance(page, 'system-config');

    console.log('System Config Performance:');
    console.log(`  Load Time: ${results.metrics.loadTime}ms`);
    console.log(`  Score: ${results.metrics.score}/100`);

    expect(results.metrics.loadTime).toBeLessThan(5000);
    expect(results.metrics.score).toBeGreaterThan(70);
  });

  test('Onboarding wizard performance', async ({ page }) => {
    await page.goto(`${baseURL}/admin/onboarding-wizard`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    const results = await performanceTester.testPagePerformance(page, 'onboarding-wizard');

    console.log('Onboarding Wizard Performance:');
    console.log(`  Load Time: ${results.metrics.loadTime}ms`);
    console.log(`  Score: ${results.metrics.score}/100`);

    expect(results.metrics.loadTime).toBeLessThan(5000);
    expect(results.metrics.score).toBeGreaterThan(70);
  });

  test.afterAll(async () => {
    // Generate performance summary report
    const fs = require('fs-extra');
    const summary = {
      testSuite: 'performance-audit',
      timestamp: new Date().toISOString(),
      environment: process.env.PRODUCTION_URL ?? 'production',
      thresholds: {
        maxLoadTime: 5000, // 5 seconds
        minScore: 70 // 70+ score
      },
      recommendations: [
        'Pages loading > 3s may need optimization',
        'Scores < 80 indicate performance issues',
        'Check network requests for large assets',
        'Consider implementing caching strategies'
      ]
    };

    await fs.writeFile(
      'test-results/performance-audit-summary.json',
      JSON.stringify(summary, null, 2)
    );

    console.log('\n📊 Performance Audit Complete!');
    console.log('   Summary saved to: test-results/performance-audit-summary.json');
  });
});
