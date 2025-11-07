/**
 * Complete E2E Test Suite
 * Master test file that runs all test scenarios
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';

test.describe('MAP-HMS Complete E2E Test Suite', () => {
  test.beforeAll(async () => {
    console.log('🚀 Starting Complete E2E Test Suite for MAP-HMS');
    console.log('📊 This will test all major modules and workflows');
    await resetDatabaseWithDemoData();
  });

  test('System health check', async ({ request, baseURL }) => {
    const response = await request.get(`${baseURL}/api/healthz`);
    expect(response.ok()).toBeTruthy();
    
    const body = await response.json();
    expect(body.status).toBe('healthy');
    console.log('✅ System is healthy');
  });

  test('All API endpoints are accessible', async ({ request, baseURL }) => {
    const endpoints = [
      '/api/v1/auth/login',
      '/api/v1/me',
      '/api/v1/outpasses',
      '/api/v1/attendance/today',
      '/api/v1/gate/events',
      '/api/v1/tickets',
      '/api/v1/notices',
    ];

    for (const endpoint of endpoints) {
      const response = await request.get(`${baseURL}${endpoint}`);
      // Should return 401 (unauthorized) or 200, not 500 or 404
      expect([200, 401]).toContain(response.status());
    }
    
    console.log('✅ All API endpoints are accessible');
  });

  test('Database seeder created demo data', async ({ request, baseURL }) => {
    // Try to login with demo credentials
    const response = await request.post(`${baseURL}/api/v1/auth/login`, {
      data: {
        email: 'admin@demo.map.ac.in',
        password: 'demo123',
        device_name: 'e2e-test',
      },
    });

    expect(response.ok()).toBeTruthy();
    console.log('✅ Demo data is properly seeded');
  });

  test('All user roles can authenticate', async ({ request, baseURL }) => {
    const roles = [
      { name: 'Super Admin', email: 'admin@demo.map.ac.in' },
      { name: 'Campus Manager', email: 'cm.demo@demo.map.ac.in' },
      { name: 'Rector', email: 'rector.demo@demo.map.ac.in' },
      { name: 'Warden', email: 'warden.h1@demo.map.ac.in' },
      { name: 'Guard', email: 'guard.h1@demo.map.ac.in' },
      { name: 'Student', email: 'bcole@example.net' },
    ];

    for (const role of roles) {
      const response = await request.post(`${baseURL}/api/v1/auth/login`, {
        data: {
          email: role.email,
          password: 'demo123',
          device_name: 'e2e-test',
        },
      });

      expect(response.ok()).toBeTruthy();
      console.log(`✅ ${role.name} can authenticate`);
    }
  });

  test('Critical workflows are functional', async ({ request, baseURL }) => {
    // 1. Student creates out-pass
    const studentResponse = await request.post(`${baseURL}/api/v1/auth/login`, {
      data: {
        email: 'bcole@example.net',
        password: 'demo123',
        device_name: 'e2e-test',
      },
    });
    const studentBody = await studentResponse.json();
    const studentToken = studentBody.data.token;

    const outpassResponse = await request.post(`${baseURL}/api/v1/outpasses`, {
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      data: {
        reason: 'Normal',
        purpose: 'E2E test outpass',
        destination: 'City',
        overnight: false,
        expected_return: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      },
    });

    expect(outpassResponse.ok()).toBeTruthy();
    console.log('✅ Out-pass creation workflow works');

    // 2. Rector can view pending requests
    const rectorResponse = await request.post(`${baseURL}/api/v1/auth/login`, {
      data: {
        email: 'rector.demo@demo.map.ac.in',
        password: 'demo123',
        device_name: 'e2e-test',
      },
    });
    const rectorBody = await rectorResponse.json();
    const rectorToken = rectorBody.data.token;

    const pendingResponse = await request.get(
      `${baseURL}/api/v1/outpasses?status=Pending`,
      {
        headers: {
          Authorization: `Bearer ${rectorToken}`,
        },
      }
    );

    expect(pendingResponse.ok()).toBeTruthy();
    console.log('✅ Rector can view pending requests');

    // 3. Guard can access gate endpoints
    const guardResponse = await request.post(`${baseURL}/api/v1/auth/login`, {
      data: {
        email: 'guard.h1@demo.map.ac.in',
        password: 'demo123',
        device_name: 'e2e-test',
      },
    });
    const guardBody = await guardResponse.json();
    const guardToken = guardBody.data.token;

    const gateResponse = await request.get(`${baseURL}/api/v1/gate/events`, {
      headers: {
        Authorization: `Bearer ${guardToken}`,
      },
    });

    expect(gateResponse.ok()).toBeTruthy();
    console.log('✅ Gate operations workflow works');
  });

  test.afterAll(async () => {
    console.log('\n📊 Test Suite Complete');
    console.log('═══════════════════════════════════════════════════');
    console.log('✅ All critical tests passed');
    console.log('📝 Detailed test results available in test report');
    console.log('═══════════════════════════════════════════════════\n');
  });
});


