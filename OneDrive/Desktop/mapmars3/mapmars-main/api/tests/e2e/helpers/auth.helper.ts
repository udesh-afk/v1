/**
 * Authentication Helper for Playwright Tests
 * Provides reusable authentication flows for different user roles
 */

import { Page, APIRequestContext } from '@playwright/test';

export interface AuthCredentials {
  email: string;
  password: string;
  device_name?: string;
}

export interface AuthToken {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
}

/**
 * Default test credentials based on DemoIndiaSeeder
 */
export const TEST_USERS = {
  SUPER_ADMIN: {
    email: 'admin@demo.map.ac.in',
    password: 'demo123',
    device_name: 'e2e-test',
  },
  CAMPUS_MANAGER: {
    email: 'cm.demo@demo.map.ac.in',
    password: 'demo123',
    device_name: 'e2e-test',
  },
  RECTOR: {
    email: 'rector.demo@demo.map.ac.in',
    password: 'demo123',
    device_name: 'e2e-test',
  },
  WARDEN: {
    email: 'warden.h1@demo.map.ac.in',
    password: 'demo123',
    device_name: 'e2e-test',
  },
  GUARD: {
    email: 'guard.h1@demo.map.ac.in',
    password: 'demo123',
    device_name: 'e2e-test',
  },
  STUDENT: {
    email: 'bcole@example.net',
    password: 'demo123',
    device_name: 'e2e-test',
  },
  HK_SUPERVISOR: {
    email: 'hk.super@demo.map.ac.in',
    password: 'demo123',
    device_name: 'e2e-test',
  },
  RM_SUPERVISOR: {
    email: 'rm.super@demo.map.ac.in',
    password: 'demo123',
    device_name: 'e2e-test',
  },
};

/**
 * Login via API and return token
 */
export async function loginViaAPI(
  request: APIRequestContext,
  baseURL: string,
  credentials: AuthCredentials
): Promise<AuthToken> {
  const response = await request.post(`${baseURL}/api/v1/auth/login`, {
    data: {
      email: credentials.email,
      password: credentials.password,
      device_name: credentials.device_name || 'e2e-test',
    },
  });

  if (!response.ok()) {
    throw new Error(`Login failed with status ${response.status()}`);
  }

  const body = await response.json();
  return body.data;
}

/**
 * Login via Filament web interface
 */
export async function loginViaWeb(
  page: Page,
  baseURL: string,
  panelPath: string,
  credentials: AuthCredentials
): Promise<void> {
  await page.goto(`${baseURL}${panelPath}/login`);
  
  // Wait for login form
  await page.waitForSelector('input[type="email"]');
  
  // Fill credentials
  await page.fill('input[type="email"]', credentials.email);
  await page.fill('input[type="password"]', credentials.password);
  
  // Submit form
  await page.click('button[type="submit"]');
  
  // Wait for redirect to dashboard
  await page.waitForURL(`**${panelPath}**`, { timeout: 10000 });
}

/**
 * Login as Super Admin via web
 */
export async function loginAsSuperAdmin(page: Page, baseURL: string): Promise<void> {
  await loginViaWeb(page, baseURL, '/admin', TEST_USERS.SUPER_ADMIN);
}

/**
 * Login as Campus Manager via web
 */
export async function loginAsCampusManager(page: Page, baseURL: string): Promise<void> {
  await loginViaWeb(page, baseURL, '/campus-manager', TEST_USERS.CAMPUS_MANAGER);
}

/**
 * Login as Rector via web
 */
export async function loginAsRector(page: Page, baseURL: string): Promise<void> {
  await loginViaWeb(page, baseURL, '/rector', TEST_USERS.RECTOR);
}

/**
 * Logout from Filament panel
 */
export async function logout(page: Page): Promise<void> {
  // Click user menu
  await page.click('[data-filament-navigation-item="logout"]', { timeout: 5000 }).catch(async () => {
    // Try alternative selector
    await page.click('button:has-text("Sign out")', { timeout: 5000 });
  });
}

/**
 * Get authenticated request context
 */
export async function getAuthenticatedContext(
  request: APIRequestContext,
  baseURL: string,
  credentials: AuthCredentials
): Promise<{ token: string; headers: Record<string, string> }> {
  const authData = await loginViaAPI(request, baseURL, credentials);
  return {
    token: authData.token,
    headers: {
      Authorization: `Bearer ${authData.token}`,
      'Content-Type': 'application/json',
    },
  };
}


