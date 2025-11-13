import { test, expect } from '@playwright/test';
import { VisualRegressionTester } from '../utils/VisualRegressionTester';
import * as path from 'path';

test.describe('Visual Regression Tests', () => {
  const baseURL = process.env.PRODUCTION_URL ?? 'https://admin.mapservices.in';
  let visualTester: VisualRegressionTester;

  test.beforeAll(() => {
    visualTester = new VisualRegressionTester('test-results');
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

  test('Dashboard visual consistency', async ({ page }) => {
    await page.goto(`${baseURL}/admin`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    const result = await visualTester.testPage(page, 'dashboard');

    // For first run, this will create baseline
    // For subsequent runs, it will compare
    console.log(`Dashboard visual test: ${result.passed ? 'PASSED' : 'FAILED'}`);
    console.log(`Diff percentage: ${result.diffPercentage.toFixed(2)}%`);

    // Allow up to 2% difference for minor variations
    expect(result.diffPercentage).toBeLessThan(2.0);
  });

  test('Tenant management visual consistency', async ({ page }) => {
    await page.goto(`${baseURL}/admin/tenants`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    const result = await visualTester.testPage(page, 'tenants');

    console.log(`Tenants visual test: ${result.passed ? 'PASSED' : 'FAILED'}`);
    console.log(`Diff percentage: ${result.diffPercentage.toFixed(2)}%`);

    expect(result.diffPercentage).toBeLessThan(2.0);
  });

  test('Staff management visual consistency', async ({ page }) => {
    await page.goto(`${baseURL}/admin/staff-managements`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    const result = await visualTester.testPage(page, 'staff-management');

    console.log(`Staff management visual test: ${result.passed ? 'PASSED' : 'FAILED'}`);
    console.log(`Diff percentage: ${result.diffPercentage.toFixed(2)}%`);

    expect(result.diffPercentage).toBeLessThan(2.0);
  });

  test('Campus view visual consistency', async ({ page }) => {
    await page.goto(`${baseURL}/admin/campuses`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    const result = await visualTester.testPage(page, 'campuses');

    console.log(`Campuses visual test: ${result.passed ? 'PASSED' : 'FAILED'}`);
    console.log(`Diff percentage: ${result.diffPercentage.toFixed(2)}%`);

    expect(result.diffPercentage).toBeLessThan(2.0);
  });

  test('Hostel view visual consistency', async ({ page }) => {
    await page.goto(`${baseURL}/admin/hostels`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    const result = await visualTester.testPage(page, 'hostels');

    console.log(`Hostels visual test: ${result.passed ? 'PASSED' : 'FAILED'}`);
    console.log(`Diff percentage: ${result.diffPercentage.toFixed(2)}%`);

    expect(result.diffPercentage).toBeLessThan(2.0);
  });

  test('Student view visual consistency', async ({ page }) => {
    await page.goto(`${baseURL}/admin/students`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    const result = await visualTester.testPage(page, 'students');

    console.log(`Students visual test: ${result.passed ? 'PASSED' : 'FAILED'}`);
    console.log(`Diff percentage: ${result.diffPercentage.toFixed(2)}%`);

    expect(result.diffPercentage).toBeLessThan(2.0);
  });

  test('System configuration visual consistency', async ({ page }) => {
    await page.goto(`${baseURL}/admin/system-configuration`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    const result = await visualTester.testPage(page, 'system-config');

    console.log(`System config visual test: ${result.passed ? 'PASSED' : 'FAILED'}`);
    console.log(`Diff percentage: ${result.diffPercentage.toFixed(2)}%`);

    expect(result.diffPercentage).toBeLessThan(2.0);
  });

  test.afterAll(async () => {
    // Generate visual regression summary
    const summary = {
      testSuite: 'visual-regression',
      timestamp: new Date().toISOString(),
      baselineDir: 'test-results/visual-baseline',
      currentDir: 'test-results/visual-current',
      diffDir: 'test-results/visual-diffs',
      note: 'First run creates baselines. Subsequent runs compare against baselines.'
    };

    const fs = require('fs-extra');
    const path = require('path');
    await fs.writeFile(
      path.join('test-results', 'visual-regression-summary.json'),
      JSON.stringify(summary, null, 2)
    );

    console.log('\n📊 Visual Regression Summary:');
    console.log('   Baseline images: test-results/visual-baseline/');
    console.log('   Current images: test-results/visual-current/');
    console.log('   Diff images: test-results/visual-diffs/');
  });
});
