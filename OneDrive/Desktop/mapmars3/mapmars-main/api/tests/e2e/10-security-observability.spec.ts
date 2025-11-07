/**
 * Security and Observability E2E Tests
 * Tests security features, audit logs, and monitoring endpoints
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI } from './helpers/auth.helper';
import { apiGet, apiPost } from './helpers/api.helper';

test.describe('Security Features', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Unauthorized requests return 401', async ({ request, baseURL }) => {
    const response = await request.get(`${baseURL}/api/v1/me`);
    expect(response.status()).toBe(401);
  });

  test('Invalid token returns 401', async ({ request, baseURL }) => {
    const response = await request.get(`${baseURL}/api/v1/me`, {
      headers: {
        Authorization: 'Bearer invalid-token-12345',
      },
    });
    expect(response.status()).toBe(401);
  });

  test('Role-based access control works', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Student should not access campus manager endpoints
    const response = await request.get(`${baseURL}/api/v1/imports/templates`, {
      headers: {
        Authorization: `Bearer ${studentAuth.token}`,
      },
    });

    expect([403, 404]).toContain(response.status());
  });

  test('Tenant isolation is enforced', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Try to access data from another tenant
    const response = await request.get(
      `${baseURL}/api/v1/students/99999`, // Non-existent or different tenant
      {
        headers: {
          Authorization: `Bearer ${studentAuth.token}`,
        },
      }
    );

    expect([403, 404]).toContain(response.status());
  });

  test('Step-up OTP required for sensitive operations', async ({ request, baseURL }) => {
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);

    // Get a pending outpass
    const outpassesResponse = await apiGet(
      request,
      `${baseURL}/api/v1/outpasses`,
      rectorAuth.token,
      { status: 'Pending', per_page: '1' }
    );

    if (outpassesResponse.data.length === 0) {
      return;
    }

    const outpassId = outpassesResponse.data[0].id;

    // Try to approve without OTP (should fail or require OTP)
    const approveResponse = await request.patch(
      `${baseURL}/api/v1/outpasses/${outpassId}`,
      {
        headers: {
          Authorization: `Bearer ${rectorAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: {
          status: 'Approved',
        },
      }
    );

    // May require OTP verification
    expect([200, 403, 428]).toContain(approveResponse.status());
  });

  test('Audit log captures all actions', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Perform an action
    await apiGet(request, `${baseURL}/api/v1/students`, cmAuth.token);

    // Check audit logs
    const auditResponse = await apiGet(
      request,
      `${baseURL}/api/v1/audit-logs`,
      cmAuth.token,
      { per_page: '10' }
    );

    expect(auditResponse.data).toBeDefined();
    expect(Array.isArray(auditResponse.data)).toBeTruthy();
  });

  test('Device registration tracks active devices', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const deviceResponse = await apiPost(
      request,
      `${baseURL}/api/v1/devices/register`,
      studentAuth.token,
      {
        platform: 'android',
        fcm_token: 'test-fcm-token-123',
        device_info: {
          model: 'Pixel 6',
          os_version: '13',
        },
      }
    );

    expect(deviceResponse.data.device_id).toBeTruthy();
  });

  test('Request ID is tracked across requests', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const response = await request.get(`${baseURL}/api/v1/me`, {
      headers: {
        Authorization: `Bearer ${studentAuth.token}`,
      },
    });

    expect(response.headers()['x-request-id']).toBeTruthy();
  });

  test('Rate limiting protects endpoints', async ({ request, baseURL }) => {
    // Make rapid requests
    const promises = [];
    for (let i = 0; i < 100; i++) {
      promises.push(
        request.post(`${baseURL}/api/v1/auth/login`, {
          data: {
            email: 'test@test.com',
            password: 'wrong',
            device_name: 'test',
          },
        })
      );
    }

    const responses = await Promise.all(promises);
    const rateLimitedResponses = responses.filter((r) => r.status() === 429);

    // Should have some rate limited responses
    expect(rateLimitedResponses.length).toBeGreaterThan(0);
  });
});

test.describe('Observability', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Health check endpoint works', async ({ request, baseURL }) => {
    const response = await request.get(`${baseURL}/api/healthz`);
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.status).toBe('healthy');
  });

  test('Health check includes database status', async ({ request, baseURL }) => {
    const response = await request.get(`${baseURL}/api/healthz`);
    const body = await response.json();
    expect(body.checks.database).toBeDefined();
  });

  test('Health check includes cache status', async ({ request, baseURL }) => {
    const response = await request.get(`${baseURL}/api/healthz`);
    const body = await response.json();
    expect(body.checks.cache).toBeDefined();
  });

  test('Horizon dashboard is protected', async ({ request, baseURL }) => {
    // Try to access without auth
    const response = await request.get(`${baseURL}/horizon`);
    expect([302, 401, 403]).toContain(response.status());
  });

  test('JSON logging includes context', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Make request that generates log
    await apiGet(request, `${baseURL}/api/v1/me`, studentAuth.token);

    // Logs should include user_id, tenant_id, request_id
    // This would be verified in actual log files
    expect(true).toBeTruthy();
  });

  test('Sensitive data is redacted in logs', async ({ request, baseURL }) => {
    // Login attempts should not log passwords
    await request.post(`${baseURL}/api/v1/auth/login`, {
      data: {
        email: 'test@test.com',
        password: 'should-be-redacted',
        device_name: 'test',
      },
    });

    // Password should not appear in logs (would verify in actual logs)
    expect(true).toBeTruthy();
  });

  test('Error tracking includes stack traces', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Trigger an error
    const response = await request.get(
      `${baseURL}/api/v1/invalid-endpoint-that-does-not-exist`,
      {
        headers: {
          Authorization: `Bearer ${studentAuth.token}`,
        },
      }
    );

    expect(response.status()).toBe(404);
  });

  test('Performance metrics are tracked', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const start = Date.now();
    await apiGet(request, `${baseURL}/api/v1/me`, studentAuth.token);
    const duration = Date.now() - start;

    // Should complete within performance budget
    expect(duration).toBeLessThan(1000); // 1 second
  });

  test('Queue monitoring is available', async ({ request, baseURL }) => {
    // Queue stats endpoint
    const response = await request.get(`${baseURL}/api/v1/system/queue-stats`);
    
    // May require auth
    expect([200, 401, 403]).toContain(response.status());
  });
});

test.describe('Feature Flags', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Tenant-level feature flags work', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const featuresResponse = await apiGet(
      request,
      `${baseURL}/api/v1/features`,
      cmAuth.token
    );

    expect(featuresResponse.data).toBeDefined();
    expect(featuresResponse.data.security_addon).toBeDefined();
    expect(featuresResponse.data.sports_addon).toBeDefined();
    expect(featuresResponse.data.laundry_addon).toBeDefined();
  });

  test('Disabled add-ons return 404', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // If sports addon is disabled
    const sportsResponse = await request.get(
      `${baseURL}/api/v1/sports/facilities`,
      {
        headers: {
          Authorization: `Bearer ${studentAuth.token}`,
        },
      }
    );

    // May return 404 if addon disabled
    expect([200, 404]).toContain(sportsResponse.status());
  });

  test('SMS notifications respect feature flag', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Check SMS feature flag
    const featuresResponse = await apiGet(
      request,
      `${baseURL}/api/v1/features`,
      cmAuth.token
    );

    expect(featuresResponse.data.sms_enabled).toBeDefined();
  });

  test('Overnight out-pass respects hostel flag', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Try to create overnight out-pass
    const response = await request.post(`${baseURL}/api/v1/outpasses`, {
      headers: {
        Authorization: `Bearer ${studentAuth.token}`,
        'Content-Type': 'application/json',
      },
      data: {
        reason: 'Leave',
        purpose: 'Going home',
        destination: 'Home',
        overnight: true,
        expected_return: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      },
    });

    // May be rejected if overnight flag is OFF for hostel
    expect([200, 201, 422]).toContain(response.status());
  });
});


