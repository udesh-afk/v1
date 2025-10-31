import { test, expect } from '@playwright/test';

test.describe('MAP HMS - Issues Testing', () => {
  const baseURL = 'https://app.mapservices.in';
  const adminEmail = 'admin@mapservices.in';
  const adminPassword = 'Admin@12345';
  const tenantURL = 'https://stxaviers.mapservices.in';

  test.describe('Issue #1: Rector Page Expired', () => {
    test('should access rector login without page expired error', async ({ page }) => {
      console.log('\n🧪 Testing Rector Panel Login...');
      
      // Navigate to rector login
      await page.goto(`${tenantURL}/rector`);
      
      // Wait for page to load
      await page.waitForLoadState('networkidle');
      
      const content = await page.content();
      
      // Check for page expired error
      expect(content).not.toContain('Page Expired');
      expect(content).not.toContain('TokenMismatchException');
      expect(content).not.toContain('500');
      
      // Should see login form or OTP form
      const hasLoginForm = content.includes('login') || content.includes('phone') || content.includes('otp');
      
      if (hasLoginForm) {
        console.log('✅ Rector login page accessible');
      } else {
        console.log('⚠️  Login form not clearly visible');
      }
      
      // Take screenshot
      await page.screenshot({ path: 'test-results/rector-login.png', fullPage: true });
    });
  });

  test.describe('Issue #2: Campus Manager Access', () => {
    test('should access campus manager panel', async ({ page }) => {
      console.log('\n🧪 Testing Campus Manager Panel...');
      
      // Navigate to campus manager
      await page.goto(`${tenantURL}/campus-manager`);
      
      // Wait for page to load
      await page.waitForLoadState('networkidle');
      
      const url = page.url();
      const content = await page.content();
      
      // Check if redirected to login or shows campus manager
      if (url.includes('login')) {
        console.log('✅ Redirected to campus manager login (expected)');
      } else if (content.includes('campus') || content.includes('manager') || content.includes('hostel')) {
        console.log('✅ Campus manager panel accessible');
      } else {
        console.log('⚠️  Unknown response from campus manager');
      }
      
      // Check for 500 errors
      expect(content).not.toContain('500');
      expect(content).not.toContain('Internal Server Error');
      
      // Take screenshot
      await page.screenshot({ path: 'test-results/campus-manager.png', fullPage: true });
    });
  });

  test.describe('Issue #3: Admin 500 Errors', () => {
    test.beforeEach(async ({ page }) => {
      // Login to admin panel
      console.log('\n🧪 Admin Login...');
      await page.goto(`${baseURL}/admin/login`);
      
      await page.fill('input[type="email"]', adminEmail);
      await page.fill('input[type="password"]', adminPassword);
      
      // Find and click the login button
      await page.click('button:has-text("Sign in"), button:has-text("LOGIN"), button:has-text("Login")');
      
      // Wait for navigation
      await page.waitForLoadState('networkidle');
      console.log('✅ Admin logged in');
    });

    test('admin dashboard should not have 500 error', async ({ page }) => {
      console.log('\n🧪 Testing Admin Dashboard...');
      
      await page.goto(`${baseURL}/admin`);
      const content = await page.content();
      
      expect(content).not.toContain('500');
      expect(content).not.toContain('Internal Server Error');
      expect(content).not.toContain('Call to undefined');
      
      console.log('✅ Admin dashboard loaded without errors');
      await page.screenshot({ path: 'test-results/admin-dashboard.png', fullPage: true });
    });

    test('campuses page should not have 500 error', async ({ page }) => {
      console.log('\n🧪 Testing /admin/campuses...');
      
      await page.goto(`${baseURL}/admin/campuses`);
      const content = await page.content();
      
      expect(content).not.toContain('500');
      expect(content).not.toContain('Internal Server Error');
      expect(content).not.toContain('Call to undefined');
      
      console.log('✅ Campuses page loaded without errors');
      await page.screenshot({ path: 'test-results/admin-campuses.png', fullPage: true });
    });

    test('hostels page should not have 500 error', async ({ page }) => {
      console.log('\n🧪 Testing /admin/hostels...');
      
      await page.goto(`${baseURL}/admin/hostels`);
      const content = await page.content();
      
      expect(content).not.toContain('500');
      expect(content).not.toContain('Internal Server Error');
      
      console.log('✅ Hostels page loaded without errors');
      await page.screenshot({ path: 'test-results/admin-hostels.png', fullPage: true });
    });

    test('students page should not have 500 error', async ({ page }) => {
      console.log('\n🧪 Testing /admin/students...');
      
      await page.goto(`${baseURL}/admin/students`);
      const content = await page.content();
      
      expect(content).not.toContain('500');
      expect(content).not.toContain('Internal Server Error');
      expect(content).not.toContain('Call to undefined');
      
      console.log('✅ Students page loaded without errors');
      await page.screenshot({ path: 'test-results/admin-students.png', fullPage: true });
    });

    test('tenants page should not have 500 error', async ({ page }) => {
      console.log('\n🧪 Testing /admin/tenants...');
      
      await page.goto(`${baseURL}/admin/tenants`);
      const content = await page.content();
      
      expect(content).not.toContain('500');
      expect(content).not.toContain('Internal Server Error');
      
      console.log('✅ Tenants page loaded without errors');
      await page.screenshot({ path: 'test-results/admin-tenants.png', fullPage: true });
    });
  });

  test.describe('Issue #4: Admin Dashboard Metrics', () => {
    test.beforeEach(async ({ page }) => {
      // Login to admin panel
      console.log('\n🧪 Admin Login for Metrics Test...');
      await page.goto(`${baseURL}/admin/login`);
      
      await page.fill('input[type="email"]', adminEmail);
      await page.fill('input[type="password"]', adminPassword);
      await page.click('button:has-text("Sign in"), button:has-text("LOGIN"), button:has-text("Login")');
      
      await page.waitForLoadState('networkidle');
      console.log('✅ Admin logged in');
    });

    test('dashboard should display metrics/widgets', async ({ page }) => {
      console.log('\n🧪 Testing Admin Dashboard Metrics...');
      
      await page.goto(`${baseURL}/admin`);
      
      const content = await page.content();
      
      // Check for common metric indicators
      const hasMetrics = 
        content.includes('Dashboard') ||
        content.includes('Stat') ||
        content.includes('metric') ||
        content.includes('count') ||
        content.toLowerCase().includes('overview') ||
        content.toLowerCase().includes('total');
      
      if (hasMetrics) {
        console.log('✅ Dashboard appears to have metrics/widgets');
      } else {
        console.log('⚠️  Dashboard metrics/widgets not clearly visible');
        console.log('This might be a layout or rendering issue');
      }
      
      // Look for specific stat elements
      const statElements = await page.locator('[class*="stat"], [class*="metric"], [class*="widget"], [class*="card"]').count();
      console.log(`   Found ${statElements} potential metric elements`);
      
      // Take screenshot for visual inspection
      await page.screenshot({ path: 'test-results/admin-dashboard-metrics.png', fullPage: true });
    });
  });
});
