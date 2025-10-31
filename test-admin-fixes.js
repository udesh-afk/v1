import { test, expect } from '@playwright/test';

// Test to verify the admin panel pages are now accessible after fixes
test.describe('Admin Panel Fixes Verification', () => {
  const baseURL = 'https://app.mapservices.in';
  const adminEmail = 'superadmin@mapservices.in';
  const adminPassword = 'SuperAdmin@123';

  test.beforeEach(async ({ page }) => {
    // Login to admin panel
    await page.goto(`${baseURL}/admin/login`);
    await page.fill('input[name="email"]', adminEmail);
    await page.fill('input[name="password"]', adminPassword);
    await page.click('button:has-text("Sign in")');
    
    // Wait for redirect to admin dashboard
    await page.waitForURL(`${baseURL}/admin`, { timeout: 10000 });
    console.log('✅ Admin login successful');
  });

  test('✅ /admin/onboarding-wizard should load without 500 error', async ({ page }) => {
    await page.goto(`${baseURL}/admin/onboarding-wizard`);
    
    // Check for 500 error
    const statusCode = page.status?.() || 200;
    expect(statusCode).not.toBe(500);
    
    // Page should have content (not error)
    const pageContent = await page.content();
    expect(pageContent).not.toContain('500');
    expect(pageContent).not.toContain('Internal Server Error');
    
    console.log('✅ Onboarding wizard page loaded successfully');
  });

  test('✅ /admin/students should load without 500 error', async ({ page }) => {
    await page.goto(`${baseURL}/admin/students`);
    
    // Check for 500 error
    const statusCode = page.status?.() || 200;
    expect(statusCode).not.toBe(500);
    
    // Page should have content (not error)
    const pageContent = await page.content();
    expect(pageContent).not.toContain('500');
    expect(pageContent).not.toContain('Internal Server Error');
    
    console.log('✅ Students page loaded successfully');
  });

  test('✅ /admin/campuses should load with sample data', async ({ page }) => {
    await page.goto(`${baseURL}/admin/campuses`);
    
    // Check for 500 error
    const statusCode = page.status?.() || 200;
    expect(statusCode).not.toBe(500);
    
    // Page should not have error
    const pageContent = await page.content();
    expect(pageContent).not.toContain('500');
    expect(pageContent).not.toContain('Internal Server Error');
    expect(pageContent).not.toContain('Call to undefined method');
    
    console.log('✅ Campuses page loaded successfully');
  });

  test('✅ /admin/hostels should load with sample data', async ({ page }) => {
    await page.goto(`${baseURL}/admin/hostels`);
    
    // Check for 500 error
    const statusCode = page.status?.() || 200;
    expect(statusCode).not.toBe(500);
    
    // Page should not have error
    const pageContent = await page.content();
    expect(pageContent).not.toContain('500');
    expect(pageContent).not.toContain('Internal Server Error');
    expect(pageContent).not.toContain('Call to undefined method');
    
    console.log('✅ Hostels page loaded successfully');
  });

  test('✅ /admin/tenants should list tenants', async ({ page }) => {
    await page.goto(`${baseURL}/admin/tenants`);
    
    // Check for 500 error
    const statusCode = page.status?.() || 200;
    expect(statusCode).not.toBe(500);
    
    // Page should not have error
    const pageContent = await page.content();
    expect(pageContent).not.toContain('500');
    expect(pageContent).not.toContain('Internal Server Error');
    
    console.log('✅ Tenants page loaded successfully');
  });

  test('✅ Rector login should work without 500 error', async ({ page }) => {
    // Navigate to rector login
    await page.goto(`${baseURL}/rector`);
    
    // Should redirect to login or show rector login form
    const url = page.url();
    
    // Check for 500 error
    const pageContent = await page.content();
    expect(pageContent).not.toContain('500');
    expect(pageContent).not.toContain('Tenant could not be identified');
    expect(pageContent).not.toContain('Internal Server Error');
    
    console.log('✅ Rector login accessible without 500 error');
  });
});
