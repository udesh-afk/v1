/**
 * Authentication and User Management E2E Tests
 * Tests login flows, user management, and role-based access
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI, loginViaWeb } from './helpers/auth.helper';

test.describe('Authentication', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('API login works for all user roles', async ({ request, baseURL }) => {
    const roles = [
      { name: 'Super Admin', user: TEST_USERS.SUPER_ADMIN },
      { name: 'Campus Manager', user: TEST_USERS.CAMPUS_MANAGER },
      { name: 'Rector', user: TEST_USERS.RECTOR },
      { name: 'Warden', user: TEST_USERS.WARDEN },
      { name: 'Guard', user: TEST_USERS.GUARD },
      { name: 'Student', user: TEST_USERS.STUDENT },
    ];

    for (const role of roles) {
      const authData = await loginViaAPI(request, baseURL!, role.user);
      expect(authData.token).toBeTruthy();
      expect(authData.user.email).toBe(role.user.email);
      console.log(`✅ ${role.name} login successful`);
    }
  });

  test('Invalid credentials return 401', async ({ request, baseURL }) => {
    const response = await request.post(`${baseURL}/api/v1/auth/login`, {
      data: {
        email: 'invalid@test.com',
        password: 'wrongpassword',
        device_name: 'e2e-test',
      },
    });

    expect(response.status()).toBe(401);
  });

  test('Super Admin can access admin panel', async ({ page, baseURL }) => {
    await loginViaWeb(page, baseURL!, '/admin', TEST_USERS.SUPER_ADMIN);
    await expect(page).toHaveURL(new RegExp('/admin.*'));
    await expect(page.locator('text=Dashboard')).toBeVisible({ timeout: 10000 });
  });

  test('Campus Manager can access campus-manager panel', async ({ page, baseURL }) => {
    await loginViaWeb(page, baseURL!, '/campus-manager', TEST_USERS.CAMPUS_MANAGER);
    await expect(page).toHaveURL(new RegExp('/campus-manager.*'));
    await expect(page.locator('text=Dashboard')).toBeVisible({ timeout: 10000 });
  });

  test('Rector can access rector panel', async ({ page, baseURL }) => {
    await loginViaWeb(page, baseURL!, '/rector', TEST_USERS.RECTOR);
    await expect(page).toHaveURL(new RegExp('/rector.*'));
    await expect(page.locator('text=Dashboard')).toBeVisible({ timeout: 10000 });
  });

  test('Student cannot access admin panels', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/admin/login`);
    await page.fill('input[type="email"]', TEST_USERS.STUDENT.email);
    await page.fill('input[type="password"]', TEST_USERS.STUDENT.password);
    await page.click('button[type="submit"]');
    
    // Should show error or redirect
    await page.waitForTimeout(2000);
    const url = page.url();
    expect(url).not.toContain('/admin/dashboard');
  });

  test('Token is valid and returns user profile', async ({ request, baseURL }) => {
    const authData = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    
    const response = await request.get(`${baseURL}/api/v1/me`, {
      headers: {
        Authorization: `Bearer ${authData.token}`,
      },
    });

    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.data.email).toBe(TEST_USERS.STUDENT.email);
    expect(body.data.role).toBeTruthy();
  });

  test('Multiple device login enforcement', async ({ request, baseURL }) => {
    const credentials = TEST_USERS.STUDENT;

    // First device login
    const auth1 = await loginViaAPI(request, baseURL!, {
      ...credentials,
      device_name: 'device-1',
    });
    expect(auth1.token).toBeTruthy();

    // Second device login (should revoke first)
    const auth2 = await loginViaAPI(request, baseURL!, {
      ...credentials,
      device_name: 'device-2',
    });
    expect(auth2.token).toBeTruthy();

    // First device token should be invalid
    const response = await request.get(`${baseURL}/api/v1/me`, {
      headers: {
        Authorization: `Bearer ${auth1.token}`,
      },
    });
    
    // Should return 401 or error
    expect(response.status()).toBe(401);
  });

  test('Logout invalidates token', async ({ request, baseURL }) => {
    const authData = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    
    // Logout
    const logoutResponse = await request.post(`${baseURL}/api/v1/auth/logout`, {
      headers: {
        Authorization: `Bearer ${authData.token}`,
      },
    });
    expect(logoutResponse.ok()).toBeTruthy();

    // Token should be invalid
    const meResponse = await request.get(`${baseURL}/api/v1/me`, {
      headers: {
        Authorization: `Bearer ${authData.token}`,
      },
    });
    expect(meResponse.status()).toBe(401);
  });
});


