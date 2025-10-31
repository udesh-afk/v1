import { test, expect } from '@playwright/test';

/**
 * @group slow
 */

test.beforeAll(async () => {
  // ensure fresh demo data
  const { execSync } = await import('node:child_process');
  execSync('php artisan migrate:fresh --force', { stdio: 'inherit' });
  
  // Run seeding with simple seeder that avoids transaction issues
  execSync('php artisan db:seed --class=PlaywrightSeeder --no-interaction', { stdio: 'inherit' });
});

test('panels load', async ({ page, baseURL }) => {
  // Test admin panel loads
  await page.goto(`${baseURL}/admin`);
  await expect(page.getByRole('heading', { name: /login/i })).toBeVisible();

  // Test campus manager panel loads
  await page.goto(`${baseURL}/campus-manager`);
  await expect(page.getByRole('heading', { name: /login/i })).toBeVisible();
});

test('student API login works', async ({ request, baseURL }) => {
  const payload = { 
    email: 'bcole@example.net', 
    password: 'demo123', 
    device_name: 'e2e-test' 
  };
  const r = await request.post(`${baseURL}/api/v1/auth/login`, { data: payload });
  expect(r.status()).toBe(200);
  const body = await r.json();
  expect(body.data.token).toBeTruthy();
});

test('warden API login works', async ({ request, baseURL }) => {
  const payload = { 
    email: 'warden.h1@demo.map.ac.in', 
    password: 'demo123', 
    device_name: 'e2e-test' 
  };
  const r = await request.post(`${baseURL}/api/v1/auth/login`, { data: payload });
  expect(r.status()).toBe(200);
  const body = await r.json();
  expect(body.data.token).toBeTruthy();
});

test('student outpasses endpoint works', async ({ request, baseURL }) => {
  // First login
  const loginPayload = { 
    email: 'bcole@example.net', 
    password: 'demo123', 
    device_name: 'e2e-test' 
  };
  const loginRes = await request.post(`${baseURL}/api/v1/auth/login`, { data: loginPayload });
  const loginBody = await loginRes.json();
  const token = loginBody.data.token;

  // Test outpasses endpoint
  const outpassRes = await request.get(`${baseURL}/api/v1/outpasses?mine=true`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  expect(outpassRes.status()).toBe(200);
  const outpassBody = await outpassRes.json();
  expect(outpassBody.data).toBeDefined();
});

test('student notices endpoint works', async ({ request, baseURL }) => {
  // First login
  const loginPayload = { 
    email: 'bcole@example.net', 
    password: 'demo123', 
    device_name: 'e2e-test' 
  };
  const loginRes = await request.post(`${baseURL}/api/v1/auth/login`, { data: loginPayload });
  const loginBody = await loginRes.json();
  const token = loginBody.data.token;

  // Test notices endpoint
  const noticesRes = await request.get(`${baseURL}/api/v1/notices?active_only=true`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  expect(noticesRes.status()).toBe(200);
  const noticesBody = await noticesRes.json();
  expect(noticesBody.data).toBeDefined();
});
