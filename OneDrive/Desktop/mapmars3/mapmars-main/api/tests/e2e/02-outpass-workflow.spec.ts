/**
 * Out-Pass Workflow E2E Tests
 * Tests the complete out-pass lifecycle including creation, approval, and expiry
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI } from './helpers/auth.helper';
import { apiGet, apiPost, apiPatch } from './helpers/api.helper';

test.describe('Out-Pass Workflow', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Student can create out-pass request', async ({ request, baseURL }) => {
    const authData = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const outpassData = {
      reason: 'Normal',
      purpose: 'Going to meet family',
      destination: 'Home',
      overnight: false,
      expected_return: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // 6 hours from now
    };

    const response = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      authData.token,
      outpassData
    );

    expect(response.data.id).toBeTruthy();
    expect(response.data.status).toBe('Pending');
    expect(response.data.reason).toBe('Normal');
  });

  test('Student can view own out-passes', async ({ request, baseURL }) => {
    const authData = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const response = await apiGet(
      request,
      `${baseURL}/api/v1/outpasses`,
      authData.token,
      { mine: 'true' }
    );

    expect(response.data).toBeDefined();
    expect(Array.isArray(response.data)).toBeTruthy();
  });

  test('Rector can view pending out-passes', async ({ request, baseURL }) => {
    const authData = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);

    const response = await apiGet(
      request,
      `${baseURL}/api/v1/outpasses`,
      authData.token,
      { status: 'Pending' }
    );

    expect(response.data).toBeDefined();
    expect(Array.isArray(response.data)).toBeTruthy();
  });

  test('Rector can approve out-pass', async ({ request, baseURL }) => {
    // Student creates request
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const createResponse = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      studentAuth.token,
      {
        reason: 'Normal',
        purpose: 'Medical checkup',
        destination: 'Hospital',
        overnight: false,
        expected_return: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      }
    );
    const outpassId = createResponse.data.id;

    // Rector approves
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);
    const approveResponse = await apiPatch(
      request,
      `${baseURL}/api/v1/outpasses/${outpassId}`,
      rectorAuth.token,
      {
        status: 'Approved',
        rector_notes: 'Approved for medical reasons',
      }
    );

    expect(approveResponse.data.status).toBe('Approved');
    expect(approveResponse.data.decided_at).toBeTruthy();
  });

  test('Rector can decline out-pass', async ({ request, baseURL }) => {
    // Student creates request
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const createResponse = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      studentAuth.token,
      {
        reason: 'Normal',
        purpose: 'Shopping',
        destination: 'Mall',
        overnight: false,
        expected_return: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
      }
    );
    const outpassId = createResponse.data.id;

    // Rector declines
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);
    const declineResponse = await apiPatch(
      request,
      `${baseURL}/api/v1/outpasses/${outpassId}`,
      rectorAuth.token,
      {
        status: 'Declined',
        rector_notes: 'Not a valid reason',
      }
    );

    expect(declineResponse.data.status).toBe('Declined');
  });

  test('Student can cancel pending out-pass', async ({ request, baseURL }) => {
    const authData = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Create outpass
    const createResponse = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      authData.token,
      {
        reason: 'Normal',
        purpose: 'Visit friend',
        destination: 'City center',
        overnight: false,
        expected_return: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
      }
    );
    const outpassId = createResponse.data.id;

    // Cancel it
    const cancelResponse = await apiPatch(
      request,
      `${baseURL}/api/v1/outpasses/${outpassId}`,
      authData.token,
      { status: 'Cancelled' }
    );

    expect(cancelResponse.data.status).toBe('Cancelled');
  });

  test('Student cannot cancel approved out-pass', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);

    // Create and approve outpass
    const createResponse = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      studentAuth.token,
      {
        reason: 'Normal',
        purpose: 'Family function',
        destination: 'Home',
        overnight: false,
        expected_return: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      }
    );
    const outpassId = createResponse.data.id;

    await apiPatch(
      request,
      `${baseURL}/api/v1/outpasses/${outpassId}`,
      rectorAuth.token,
      { status: 'Approved' }
    );

    // Try to cancel
    const cancelResponse = await request.patch(
      `${baseURL}/api/v1/outpasses/${outpassId}`,
      {
        headers: {
          Authorization: `Bearer ${studentAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: { status: 'Cancelled' },
      }
    );

    expect(cancelResponse.status()).toBe(422); // Validation error
  });

  test('Overnight out-pass requires overnight flag', async ({ request, baseURL }) => {
    const authData = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const outpassData = {
      reason: 'Leave',
      purpose: 'Going home for weekend',
      destination: 'Home',
      overnight: true,
      expected_return: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // 2 days
    };

    const response = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      authData.token,
      outpassData
    );

    expect(response.data.overnight).toBe(true);
    expect(response.data.reason).toBe('Leave');
  });

  test('Sick leave out-pass can be created', async ({ request, baseURL }) => {
    const authData = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const outpassData = {
      reason: 'Sick',
      purpose: 'Medical emergency - need to see doctor',
      destination: 'Hospital',
      overnight: false,
      expected_return: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    };

    const response = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      authData.token,
      outpassData
    );

    expect(response.data.reason).toBe('Sick');
    expect(response.data.status).toBe('Pending');
  });

  test('Out-pass appears in gate list after approval', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);
    const guardAuth = await loginViaAPI(request, baseURL!, TEST_USERS.GUARD);

    // Create and approve
    const createResponse = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      studentAuth.token,
      {
        reason: 'Normal',
        purpose: 'Approved exit test',
        destination: 'City',
        overnight: false,
        expected_return: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
      }
    );
    const outpassId = createResponse.data.id;

    await apiPatch(
      request,
      `${baseURL}/api/v1/outpasses/${outpassId}`,
      rectorAuth.token,
      { status: 'Approved' }
    );

    // Guard checks list
    const gateListResponse = await apiGet(
      request,
      `${baseURL}/api/v1/gate/outpasses`,
      guardAuth.token,
      { status: 'Approved' }
    );

    expect(gateListResponse.data).toBeDefined();
    const foundOutpass = gateListResponse.data.find((op: any) => op.id === outpassId);
    expect(foundOutpass).toBeTruthy();
  });
});


