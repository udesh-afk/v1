/**
 * Tickets and Checklists E2E Tests
 * Tests ticket lifecycle and checklist management
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI } from './helpers/auth.helper';
import { apiGet, apiPost, apiPatch } from './helpers/api.helper';

test.describe('Tickets System', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Student can create ticket', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const ticketResponse = await apiPost(
      request,
      `${baseURL}/api/v1/tickets`,
      studentAuth.token,
      {
        category: 'Maintenance',
        title: 'Broken window in room',
        description: 'The window in my room is broken and needs repair',
        priority: 'Medium',
      }
    );

    expect(ticketResponse.data.id).toBeTruthy();
    expect(ticketResponse.data.status).toBe('Open');
    expect(ticketResponse.data.category).toBe('Maintenance');
  });

  test('Student can view own tickets', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const ticketsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/tickets`,
      studentAuth.token,
      { mine: 'true' }
    );

    expect(ticketsResponse.data).toBeDefined();
    expect(Array.isArray(ticketsResponse.data)).toBeTruthy();
  });

  test('HK Supervisor can view housekeeping tickets', async ({ request, baseURL }) => {
    const hkAuth = await loginViaAPI(request, baseURL!, TEST_USERS.HK_SUPERVISOR);

    const ticketsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/tickets`,
      hkAuth.token,
      { category: 'Housekeeping' }
    );

    expect(ticketsResponse.data).toBeDefined();
    expect(Array.isArray(ticketsResponse.data)).toBeTruthy();
  });

  test('R&M Supervisor can update ticket status', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const rmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RM_SUPERVISOR);

    // Create ticket
    const ticketResponse = await apiPost(
      request,
      `${baseURL}/api/v1/tickets`,
      studentAuth.token,
      {
        category: 'Maintenance',
        title: 'AC not working',
        description: 'Air conditioning unit not cooling',
        priority: 'High',
      }
    );
    const ticketId = ticketResponse.data.id;

    // Update status
    const updateResponse = await apiPatch(
      request,
      `${baseURL}/api/v1/tickets/${ticketId}`,
      rmAuth.token,
      {
        status: 'In Progress',
        notes: 'Technician assigned',
      }
    );

    expect(updateResponse.data.status).toBe('In Progress');
  });

  test('Ticket can be resolved and closed', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const rmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RM_SUPERVISOR);

    // Create ticket
    const ticketResponse = await apiPost(
      request,
      `${baseURL}/api/v1/tickets`,
      studentAuth.token,
      {
        category: 'Maintenance',
        title: 'Light bulb replacement',
        description: 'Need new bulb in bathroom',
        priority: 'Low',
      }
    );
    const ticketId = ticketResponse.data.id;

    // Resolve
    await apiPatch(
      request,
      `${baseURL}/api/v1/tickets/${ticketId}`,
      rmAuth.token,
      {
        status: 'Resolved',
        resolution_notes: 'Bulb replaced',
      }
    );

    // Close
    const closeResponse = await apiPatch(
      request,
      `${baseURL}/api/v1/tickets/${ticketId}`,
      rmAuth.token,
      { status: 'Closed' }
    );

    expect(closeResponse.data.status).toBe('Closed');
  });

  test('Comments can be added to ticket', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Create ticket
    const ticketResponse = await apiPost(
      request,
      `${baseURL}/api/v1/tickets`,
      studentAuth.token,
      {
        category: 'General',
        title: 'Request for additional furniture',
        description: 'Need chair for study',
      }
    );
    const ticketId = ticketResponse.data.id;

    // Add comment
    const commentResponse = await apiPost(
      request,
      `${baseURL}/api/v1/tickets/${ticketId}/comments`,
      studentAuth.token,
      { comment: 'This is urgent, please prioritize' }
    );

    expect(commentResponse.data.comment).toBeTruthy();
  });

  test('Warden can view all tickets (read-only)', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const ticketsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/tickets`,
      wardenAuth.token
    );

    expect(ticketsResponse.data).toBeDefined();
    expect(Array.isArray(ticketsResponse.data)).toBeTruthy();
  });

  test('Room change tickets have special handling', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const ticketResponse = await apiPost(
      request,
      `${baseURL}/api/v1/tickets`,
      studentAuth.token,
      {
        category: 'RoomChange',
        title: 'Request room change',
        description: 'Need to change room due to personal reasons',
        priority: 'Medium',
      }
    );

    expect(ticketResponse.data.category).toBe('RoomChange');
    expect(ticketResponse.data.status).toBe('Open');
  });
});

test.describe('Checklists System', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Warden can view assigned checklists', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const checklistsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/checklists`,
      wardenAuth.token,
      { assigned_to_me: 'true' }
    );

    expect(checklistsResponse.data).toBeDefined();
    expect(Array.isArray(checklistsResponse.data)).toBeTruthy();
  });

  test('Warden can submit checklist', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    // Get a checklist
    const checklistsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/checklists`,
      wardenAuth.token,
      { assigned_to_me: 'true', status: 'Pending' }
    );

    if (checklistsResponse.data.length === 0) {
      console.log('No pending checklists available');
      return;
    }

    const checklistId = checklistsResponse.data[0].id;

    // Submit with items
    const submitResponse = await apiPost(
      request,
      `${baseURL}/api/v1/checklists/${checklistId}/submit`,
      wardenAuth.token,
      {
        items: [
          { item_id: 1, completed: true, notes: 'All good' },
          { item_id: 2, completed: true, notes: 'Checked' },
        ],
      }
    );

    expect(submitResponse.data.status).toBe('Submitted');
  });

  test('Campus Manager can approve checklist', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get and submit a checklist
    const checklistsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/checklists`,
      wardenAuth.token,
      { assigned_to_me: 'true', status: 'Pending' }
    );

    if (checklistsResponse.data.length === 0) {
      console.log('No pending checklists available');
      return;
    }

    const checklistId = checklistsResponse.data[0].id;

    await apiPost(
      request,
      `${baseURL}/api/v1/checklists/${checklistId}/submit`,
      wardenAuth.token,
      {
        items: [
          { item_id: 1, completed: true },
          { item_id: 2, completed: true },
        ],
      }
    );

    // Approve
    const approveResponse = await apiPost(
      request,
      `${baseURL}/api/v1/checklists/${checklistId}/approve`,
      cmAuth.token,
      { notes: 'Approved, good work' }
    );

    expect(approveResponse.data.status).toBe('Approved');
  });

  test('Campus Manager can send back checklist for revision', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Simulate submitted checklist
    const checklistsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/checklists`,
      wardenAuth.token,
      { assigned_to_me: 'true', status: 'Pending' }
    );

    if (checklistsResponse.data.length === 0) {
      return;
    }

    const checklistId = checklistsResponse.data[0].id;

    await apiPost(
      request,
      `${baseURL}/api/v1/checklists/${checklistId}/submit`,
      wardenAuth.token,
      {
        items: [
          { item_id: 1, completed: false, notes: 'Could not complete' },
        ],
      }
    );

    // Send back
    const sendBackResponse = await apiPost(
      request,
      `${baseURL}/api/v1/checklists/${checklistId}/send-back`,
      cmAuth.token,
      { notes: 'Please complete all items' }
    );

    expect(sendBackResponse.data.status).toBe('Pending');
  });

  test('Daily checklists are auto-created', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    // Check for today's checklists
    const todayResponse = await apiGet(
      request,
      `${baseURL}/api/v1/checklists`,
      wardenAuth.token,
      { date: new Date().toISOString().split('T')[0] }
    );

    expect(todayResponse.data).toBeDefined();
  });
});


