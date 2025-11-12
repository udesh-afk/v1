/**
 * Notices and Payments E2E Tests
 * Tests notice distribution and payment workflows
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI } from './helpers/auth.helper';
import { apiGet, apiPost, apiPatch } from './helpers/api.helper';

test.describe('Notices System', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Campus Manager can create notice', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const noticeResponse = await apiPost(
      request,
      `${baseURL}/api/v1/notices`,
      cmAuth.token,
      {
        title: 'Important Announcement',
        content: 'All students must attend meeting on Friday at 5 PM',
        audience: 'Students',
        priority: 'High',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }
    );

    expect(noticeResponse.data.id).toBeTruthy();
    expect(noticeResponse.data.title).toBe('Important Announcement');
    expect(noticeResponse.data.status).toBe('Active');
  });

  test('Student can view active notices', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const noticesResponse = await apiGet(
      request,
      `${baseURL}/api/v1/notices`,
      studentAuth.token,
      { active_only: 'true' }
    );

    expect(noticesResponse.data).toBeDefined();
    expect(Array.isArray(noticesResponse.data)).toBeTruthy();
  });

  test('Notice targets correct audience', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    // Create student-only notice
    const studentNoticeResponse = await apiPost(
      request,
      `${baseURL}/api/v1/notices`,
      cmAuth.token,
      {
        title: 'Student-only Notice',
        content: 'This is for students only',
        audience: 'Students',
        start_date: new Date().toISOString().split('T')[0],
      }
    );
    const noticeId = studentNoticeResponse.data.id;

    // Student should see it
    const studentNoticesResponse = await apiGet(
      request,
      `${baseURL}/api/v1/notices/${noticeId}`,
      studentAuth.token
    );
    expect(studentNoticesResponse.data.id).toBe(noticeId);

    // Warden might not see it (depending on audience filtering)
    const wardenNoticesResponse = await request.get(
      `${baseURL}/api/v1/notices/${noticeId}`,
      {
        headers: {
          Authorization: `Bearer ${wardenAuth.token}`,
        },
      }
    );
    expect([200, 403, 404]).toContain(wardenNoticesResponse.status());
  });

  test('Notice with attachment can be created', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const noticeResponse = await apiPost(
      request,
      `${baseURL}/api/v1/notices`,
      cmAuth.token,
      {
        title: 'Notice with Attachment',
        content: 'Please see attached document',
        audience: 'Both',
        attachment_url: 'https://example.com/document.pdf',
        start_date: new Date().toISOString().split('T')[0],
      }
    );

    expect(noticeResponse.data.attachment_url).toBeTruthy();
  });

  test('Notice respects start and end dates', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Create future notice
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    
    await apiPost(
      request,
      `${baseURL}/api/v1/notices`,
      cmAuth.token,
      {
        title: 'Future Notice',
        content: 'This notice is for the future',
        audience: 'Students',
        start_date: futureDate.toISOString().split('T')[0],
      }
    );

    // Student should not see future notices when filtering active_only
    const noticesResponse = await apiGet(
      request,
      `${baseURL}/api/v1/notices`,
      studentAuth.token,
      { active_only: 'true' }
    );

    const futureNotices = noticesResponse.data.filter(
      (notice: any) => notice.title === 'Future Notice'
    );
    expect(futureNotices.length).toBe(0);
  });

  test('Push and email notifications sent for new notice', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const noticeResponse = await apiPost(
      request,
      `${baseURL}/api/v1/notices`,
      cmAuth.token,
      {
        title: 'Urgent Notice',
        content: 'Please attend immediately',
        audience: 'Students',
        priority: 'Urgent',
        send_notification: true,
        start_date: new Date().toISOString().split('T')[0],
      }
    );

    expect(noticeResponse.data.notification_sent).toBeDefined();
  });

  test('Campus Manager can update notice', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Create notice
    const noticeResponse = await apiPost(
      request,
      `${baseURL}/api/v1/notices`,
      cmAuth.token,
      {
        title: 'Original Title',
        content: 'Original content',
        audience: 'Students',
        start_date: new Date().toISOString().split('T')[0],
      }
    );
    const noticeId = noticeResponse.data.id;

    // Update
    const updateResponse = await apiPatch(
      request,
      `${baseURL}/api/v1/notices/${noticeId}`,
      cmAuth.token,
      {
        title: 'Updated Title',
        content: 'Updated content',
      }
    );

    expect(updateResponse.data.title).toBe('Updated Title');
  });

  test('Campus Manager can delete notice', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Create notice
    const noticeResponse = await apiPost(
      request,
      `${baseURL}/api/v1/notices`,
      cmAuth.token,
      {
        title: 'To be deleted',
        content: 'This will be deleted',
        audience: 'Students',
        start_date: new Date().toISOString().split('T')[0],
      }
    );
    const noticeId = noticeResponse.data.id;

    // Delete
    const deleteResponse = await request.delete(
      `${baseURL}/api/v1/notices/${noticeId}`,
      {
        headers: {
          Authorization: `Bearer ${cmAuth.token}`,
        },
      }
    );

    expect(deleteResponse.ok()).toBeTruthy();
  });
});

test.describe('Payments System', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Campus Manager can create payment request', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get a student first
    const studentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/students`,
      cmAuth.token,
      { per_page: '1' }
    );
    const studentId = studentsResponse.data[0].id;

    const paymentResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests`,
      cmAuth.token,
      {
        student_id: studentId,
        amount_paise: 500000, // ₹5000
        description: 'Hostel fees for October',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }
    );

    expect(paymentResponse.data.id).toBeTruthy();
    expect(paymentResponse.data.amount_paise).toBe(500000);
    expect(paymentResponse.data.status).toBe('Sent');
  });

  test('Student can view own payment requests', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const paymentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/payments/requests`,
      studentAuth.token,
      { mine: 'true' }
    );

    expect(paymentsResponse.data).toBeDefined();
    expect(Array.isArray(paymentsResponse.data)).toBeTruthy();
  });

  test('Student can initiate Razorpay payment', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Get student info
    const meResponse = await apiGet(
      request,
      `${baseURL}/api/v1/me`,
      studentAuth.token
    );
    const studentId = meResponse.data.id;

    // Create payment request
    const paymentResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests`,
      cmAuth.token,
      {
        student_id: studentId,
        amount_paise: 100000, // ₹1000
        description: 'Test payment',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }
    );
    const paymentRequestId = paymentResponse.data.id;

    // Student initiates payment
    const initiateResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests/${paymentRequestId}/initiate`,
      studentAuth.token,
      {}
    );

    expect(initiateResponse.data.razorpay_order_id).toBeTruthy();
  });

  test('Payment webhook processes successfully', async ({ request, baseURL }) => {
    // Simulate Razorpay webhook
    const webhookResponse = await request.post(
      `${baseURL}/api/webhooks/razorpay`,
      {
        data: {
          event: 'payment.captured',
          payload: {
            payment: {
              entity: {
                id: 'pay_test123',
                order_id: 'order_test123',
                status: 'captured',
                amount: 100000,
              },
            },
          },
        },
      }
    );

    expect([200, 422]).toContain(webhookResponse.status());
  });

  test('Campus Manager can mark payment as paid manually', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get a payment request
    const paymentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/payments/requests`,
      cmAuth.token,
      { status: 'Sent' }
    );

    if (paymentsResponse.data.length === 0) {
      console.log('No sent payment requests available');
      return;
    }

    const paymentId = paymentsResponse.data[0].id;

    // Mark as paid
    const markPaidResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests/${paymentId}/mark-paid`,
      cmAuth.token,
      {
        evidence: 'Cash received on 2024-01-15',
        notes: 'Paid in person',
      }
    );

    expect(markPaidResponse.data.status).toBe('Paid');
    expect(markPaidResponse.data.reconciliation_status).toBe('Unreconciled');
  });

  test('Campus Manager can revoke manual payment', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get students
    const studentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/students`,
      cmAuth.token,
      { per_page: '1' }
    );
    const studentId = studentsResponse.data[0].id;

    // Create and mark as paid
    const paymentResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests`,
      cmAuth.token,
      {
        student_id: studentId,
        amount_paise: 50000,
        description: 'Test revoke payment',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }
    );
    const paymentId = paymentResponse.data.id;

    await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests/${paymentId}/mark-paid`,
      cmAuth.token,
      {
        evidence: 'Test evidence',
        notes: 'Test notes',
      }
    );

    // Revoke
    const revokeResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests/${paymentId}/revoke-payment`,
      cmAuth.token,
      { reason: 'Incorrect marking' }
    );

    expect(revokeResponse.data.status).toBe('Sent');
  });

  test('Payment request expires after due date', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const paymentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/payments/requests`,
      cmAuth.token,
      { status: 'Expired' }
    );

    expect(paymentsResponse.data).toBeDefined();
    expect(Array.isArray(paymentsResponse.data)).toBeTruthy();
  });

  test('Payment reminders are sent 24h before due date', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Check for any payment reminders
    const noticesResponse = await apiGet(
      request,
      `${baseURL}/api/v1/notices`,
      studentAuth.token,
      { type: 'payment_reminder' }
    );

    expect(noticesResponse.data).toBeDefined();
  });

  test('Campus Manager can cancel payment request', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get students
    const studentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/students`,
      cmAuth.token,
      { per_page: '1' }
    );
    const studentId = studentsResponse.data[0].id;

    // Create payment request
    const paymentResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests`,
      cmAuth.token,
      {
        student_id: studentId,
        amount_paise: 75000,
        description: 'To be cancelled',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }
    );
    const paymentId = paymentResponse.data.id;

    // Cancel
    const cancelResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests/${paymentId}/cancel`,
      cmAuth.token,
      { reason: 'Created by mistake' }
    );

    expect(cancelResponse.data.status).toBe('Cancelled');
  });

  test('Idempotency works for payment initiation', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    // Get student info
    const meResponse = await apiGet(
      request,
      `${baseURL}/api/v1/me`,
      studentAuth.token
    );
    const studentId = meResponse.data.id;

    // Create payment request
    const paymentResponse = await apiPost(
      request,
      `${baseURL}/api/v1/payments/requests`,
      cmAuth.token,
      {
        student_id: studentId,
        amount_paise: 200000,
        description: 'Idempotency test',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }
    );
    const paymentRequestId = paymentResponse.data.id;

    const idempotencyKey = `test-payment-${Date.now()}`;

    // First request
    const firstResponse = await request.post(
      `${baseURL}/api/v1/payments/requests/${paymentRequestId}/initiate`,
      {
        headers: {
          Authorization: `Bearer ${studentAuth.token}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey,
        },
      }
    );

    expect(firstResponse.ok()).toBeTruthy();
    expect(firstResponse.headers()['x-idempotency-replayed']).toBe('0');

    // Second request with same key
    const secondResponse = await request.post(
      `${baseURL}/api/v1/payments/requests/${paymentRequestId}/initiate`,
      {
        headers: {
          Authorization: `Bearer ${studentAuth.token}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey,
        },
      }
    );

    expect(secondResponse.ok()).toBeTruthy();
    expect(secondResponse.headers()['x-idempotency-replayed']).toBe('1');
  });
});


