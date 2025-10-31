import { test, expect } from '@playwright/test';

test.beforeAll(async () => {
  // ensure fresh demo data
  const { execSync } = await import('node:child_process');
  execSync('php artisan migrate:fresh --force', { stdio: 'inherit' });
  execSync('php artisan db:seed --class=DemoIndiaSeederPlaywright --no-interaction', { stdio: 'inherit' });
});

test('P3: Idempotency test', async ({ request, baseURL }) => {
  // First login
  const loginPayload = { 
    email: 'bcole@example.net', 
    password: 'demo123', 
    device_name: 'e2e-test' 
  };
  const loginRes = await request.post(`${baseURL}/api/v1/auth/login`, { data: loginPayload });
  const loginBody = await loginRes.json();
  const token = loginBody.data.token;

  // Test idempotency with payments
  const idempotencyKey = 'test-key-' + Date.now();
  const paymentPayload = {
    student_id: 1,
    amount_paise: 25000,
    mode: 'upi'
  };

  // First request
  const res1 = await request.post(`${baseURL}/api/v1/payments`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'X-Idempotency-Key': idempotencyKey,
      'Content-Type': 'application/json'
    },
    data: paymentPayload
  });
  expect(res1.status()).toBe(201);
  expect(res1.headers()['x-idempotency-replayed']).toBe('0');

  // Second request (should be replayed)
  const res2 = await request.post(`${baseURL}/api/v1/payments`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'X-Idempotency-Key': idempotencyKey,
      'Content-Type': 'application/json'
    },
    data: paymentPayload
  });
  expect(res2.status()).toBe(201);
  expect(res2.headers()['x-idempotency-replayed']).toBe('1');
});

test('P3: Push device registration', async ({ request, baseURL }) => {
  // First login
  const loginPayload = { 
    email: 'bcole@example.net', 
    password: 'demo123', 
    device_name: 'e2e-test' 
  };
  const loginRes = await request.post(`${baseURL}/api/v1/auth/login`, { data: loginPayload });
  const loginBody = await loginRes.json();
  const token = loginBody.data.token;

  // Test device registration
  const deviceRes = await request.post(`${baseURL}/api/v1/devices/register`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    data: {
      platform: 'android',
      token: 'demo-token-123',
      meta: { app: 'mobile' }
    }
  });
  expect(deviceRes.status()).toBe(200);
  const deviceBody = await deviceRes.json();
  expect(deviceBody.ok).toBe(true);
});

test('P3: Attachment presign (S3 fallback)', async ({ request, baseURL }) => {
  // First login
  const loginPayload = { 
    email: 'bcole@example.net', 
    password: 'demo123', 
    device_name: 'e2e-test' 
  };
  const loginRes = await request.post(`${baseURL}/api/v1/auth/login`, { data: loginPayload });
  const loginBody = await loginRes.json();
  const token = loginBody.data.token;

  // Test attachment presign (should fallback gracefully)
  const attachmentRes = await request.post(`${baseURL}/api/v1/attachments/presign`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    data: {
      filename: 'receipt.jpg',
      mime: 'image/jpeg'
    }
  });
  expect(attachmentRes.status()).toBe(200);
  const attachmentBody = await attachmentRes.json();
  expect(attachmentBody.configured).toBeDefined();
});

test('P3: OTP endpoints', async ({ request, baseURL }) => {
  // First login
  const loginPayload = { 
    email: 'bcole@example.net', 
    password: 'demo123', 
    device_name: 'e2e-test' 
  };
  const loginRes = await request.post(`${baseURL}/api/v1/auth/login`, { data: loginPayload });
  const loginBody = await loginRes.json();
  const token = loginBody.data.token;

  // Test OTP start
  const otpStartRes = await request.post(`${baseURL}/api/v1/otp/start`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    data: {
      purpose: 'outpass_approve',
      channel: 'sms',
      to: '+919876543210'
    }
  });
  expect(otpStartRes.status()).toBe(200);
  const otpStartBody = await otpStartRes.json();
  expect(otpStartBody.ok).toBe(true);

  // Test OTP verify (will fail without real code, but endpoint should work)
  const otpVerifyRes = await request.post(`${baseURL}/api/v1/otp/verify`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    data: {
      purpose: 'outpass_approve',
      code: '123456'
    }
  });
  expect(otpVerifyRes.status()).toBe(422);
  const otpVerifyBody = await otpVerifyRes.json();
  expect(otpVerifyBody.ok).toBe(false);
});
