/**
 * Gate Operations E2E Tests
 * Tests gate entry/exit, QR scanning simulation, and offline queue
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI } from './helpers/auth.helper';
import { apiGet, apiPost } from './helpers/api.helper';

test.describe('Gate Operations', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Guard can record exit with approved out-pass', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    // Create and approve out-pass
    const outpassResponse = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      studentAuth.token,
      {
        reason: 'Normal',
        purpose: 'Gate test exit',
        destination: 'City',
        overnight: false,
        expected_return: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      }
    );
    const outpassId = outpassResponse.data.id;
    const studentId = outpassResponse.data.student_id;

    await apiPost(
      request,
      `${baseURL}/api/v1/outpasses/${outpassId}/approve`,
      rectorAuth.token,
      { rector_notes: 'Approved for testing' }
    );

    // Guard records exit
    const exitResponse = await apiPost(
      request,
      `${baseURL}/api/v1/gate/out`,
      guardAuth.token,
      {
        student_id: studentId,
        outpass_id: outpassId,
        method: 'QR',
        notes: 'Exit via QR scan',
      }
    );

    expect(exitResponse.data.direction).toBe('OUT');
    expect(exitResponse.data.student_id).toBe(studentId);
    expect(exitResponse.data.method).toBe('QR');
  });

  test('Guard can record entry', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    // Create and approve out-pass, then exit
    const outpassResponse = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      studentAuth.token,
      {
        reason: 'Normal',
        purpose: 'Gate entry test',
        destination: 'City',
        overnight: false,
        expected_return: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      }
    );
    const outpassId = outpassResponse.data.id;
    const studentId = outpassResponse.data.student_id;

    await apiPost(
      request,
      `${baseURL}/api/v1/outpasses/${outpassId}/approve`,
      rectorAuth.token,
      {}
    );

    await apiPost(
      request,
      `${baseURL}/api/v1/gate/out`,
      guardAuth.token,
      { student_id: studentId, outpass_id: outpassId, method: 'QR' }
    );

    // Record entry
    const entryResponse = await apiPost(
      request,
      `${baseURL}/api/v1/gate/in`,
      guardAuth.token,
      {
        student_id: studentId,
        method: 'QR',
        notes: 'Entry via QR scan',
      }
    );

    expect(entryResponse.data.direction).toBe('IN');
    expect(entryResponse.data.student_id).toBe(studentId);
  });

  test('Guard can use emergency exit', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);
    
    // Get a student ID from students list
    const studentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/students`,
      guardAuth.token,
      { per_page: '1' }
    );
    const studentId = studentsResponse.data[0].id;

    // Record emergency exit
    const emergencyResponse = await apiPost(
      request,
      `${baseURL}/api/v1/gate/out`,
      guardAuth.token,
      {
        student_id: studentId,
        method: 'EMERGENCY',
        notes: 'Emergency exit - family emergency',
      }
    );

    expect(emergencyResponse.data.direction).toBe('OUT');
    expect(emergencyResponse.data.method).toBe('EMERGENCY');
  });

  test('Guard can search students for gate operations', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const searchResponse = await apiGet(
      request,
      `${baseURL}/api/v1/gate/students/search`,
      guardAuth.token,
      { query: 'cole' }
    );

    expect(searchResponse.data).toBeDefined();
    expect(Array.isArray(searchResponse.data)).toBeTruthy();
  });

  test('Guard can view gate event history', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const historyResponse = await apiGet(
      request,
      `${baseURL}/api/v1/gate/events`,
      guardAuth.token,
      { per_page: '20' }
    );

    expect(historyResponse.data).toBeDefined();
    expect(Array.isArray(historyResponse.data)).toBeTruthy();
  });

  test('Guard can submit offline queue', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    // Simulate offline queue submission
    const queueData = [
      {
        student_id: 1,
        direction: 'OUT',
        method: 'QR',
        occurred_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
        offline_queued: true,
      },
      {
        student_id: 1,
        direction: 'IN',
        method: 'QR',
        occurred_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
        offline_queued: true,
      },
    ];

    const syncResponse = await apiPost(
      request,
      `${baseURL}/api/v1/gate/sync`,
      guardAuth.token,
      { events: queueData }
    );

    expect(syncResponse.data.synced).toBeDefined();
  });

  test('Guard can view today\'s currently out students', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const outStudentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/gate/currently-out`,
      guardAuth.token
    );

    expect(outStudentsResponse.data).toBeDefined();
    expect(Array.isArray(outStudentsResponse.data)).toBeTruthy();
  });

  test('Guard can view late returns', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const lateReturnsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/gate/late-returns`,
      guardAuth.token
    );

    expect(lateReturnsResponse.data).toBeDefined();
    expect(Array.isArray(lateReturnsResponse.data)).toBeTruthy();
  });

  test('Guard duty handover records shift change', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const handoverResponse = await apiPost(
      request,
      `${baseURL}/api/v1/gate/handover`,
      guardAuth.token,
      {
        shift: 'Morning',
        notes: 'All clear, 15 students currently out',
        next_guard_name: 'John Doe',
      }
    );

    expect(handoverResponse.data.shift).toBe('Morning');
  });

  test('Guard heartbeat endpoint works', async ({ request, baseURL }) => {
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    const heartbeatResponse = await apiPost(
      request,
      `${baseURL}/api/v1/gate/heartbeat`,
      guardAuth.token,
      {
        app_version: '1.0.0',
        connectivity: 'online',
      }
    );

    expect(heartbeatResponse.data.ok).toBeTruthy();
  });
});


