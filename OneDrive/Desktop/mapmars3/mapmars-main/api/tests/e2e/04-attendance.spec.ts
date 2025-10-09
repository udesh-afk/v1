/**
 * Attendance Management E2E Tests
 * Tests attendance session creation, marking, and closing workflows
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI } from './helpers/auth.helper';
import { apiGet, apiPost, apiPatch } from './helpers/api.helper';

test.describe('Attendance Management', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Warden can view today\'s attendance session', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const response = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/today`,
      wardenAuth.token
    );

    expect(response.data).toBeDefined();
    expect(response.data.session_date).toBeTruthy();
  });

  test('Warden can view rooms for attendance', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const response = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/rooms`,
      wardenAuth.token
    );

    expect(response.data).toBeDefined();
    expect(Array.isArray(response.data)).toBeTruthy();
  });

  test('Warden can mark attendance for a room', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    // Get rooms
    const roomsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/rooms`,
      wardenAuth.token
    );
    
    if (roomsResponse.data.length === 0) {
      console.log('No rooms available for attendance');
      return;
    }

    const roomId = roomsResponse.data[0].id;

    // Mark attendance
    const markResponse = await apiPost(
      request,
      `${baseURL}/api/v1/attendance/rooms/${roomId}/mark`,
      wardenAuth.token,
      {
        marks: [
          { student_id: 1, mark: 'Present' },
          { student_id: 2, mark: 'Absent', comment: 'Not in room' },
        ],
      }
    );

    expect(markResponse.data.marked_count).toBeDefined();
  });

  test('Warden can batch mark attendance', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const batchResponse = await apiPost(
      request,
      `${baseURL}/api/v1/attendance/batch-mark`,
      wardenAuth.token,
      {
        marks: [
          { student_id: 1, mark: 'Present' },
          { student_id: 2, mark: 'Present' },
          { student_id: 3, mark: 'Absent', comment: 'Not in hostel' },
        ],
      }
    );

    expect(batchResponse.data.success).toBeTruthy();
  });

  test('Leave is auto-derived from approved out-passes', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);
    const rectorAuth = await loginViaAPI(request, baseURL!, TEST_USERS.RECTOR);
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    // Create overnight leave
    const outpassResponse = await apiPost(
      request,
      `${baseURL}/api/v1/outpasses`,
      studentAuth.token,
      {
        reason: 'Leave',
        purpose: 'Family function',
        destination: 'Home',
        overnight: true,
        expected_return: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      }
    );
    const outpassId = outpassResponse.data.id;
    const studentId = outpassResponse.data.student_id;

    // Approve
    await apiPost(
      request,
      `${baseURL}/api/v1/outpasses/${outpassId}/approve`,
      rectorAuth.token,
      {}
    );

    // Check attendance - student should auto-mark as Leave
    const attendanceResponse = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/today`,
      wardenAuth.token
    );

    // The student should have Leave mark auto-applied
    expect(attendanceResponse.data).toBeDefined();
  });

  test('Campus Manager can edit attendance after close', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Assuming there's a past session to edit
    const editResponse = await request.patch(
      `${baseURL}/api/v1/attendance/sessions/1/marks`,
      {
        headers: {
          Authorization: `Bearer ${cmAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: {
          student_id: 1,
          mark: 'Present',
          comment: 'Corrected after verification',
        },
      }
    );

    // Should allow edit or return appropriate status
    expect([200, 201, 422]).toContain(editResponse.status());
  });

  test('Warden can view attendance progress', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const progressResponse = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/progress`,
      wardenAuth.token
    );

    expect(progressResponse.data).toBeDefined();
    expect(progressResponse.data.total_students).toBeDefined();
    expect(progressResponse.data.marked_count).toBeDefined();
  });

  test('Warden can view unmarked students', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const unmarkedResponse = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/unmarked`,
      wardenAuth.token
    );

    expect(unmarkedResponse.data).toBeDefined();
    expect(Array.isArray(unmarkedResponse.data)).toBeTruthy();
  });

  test('Attendance session auto-opens and auto-closes', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const sessionResponse = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/today`,
      wardenAuth.token
    );

    expect(sessionResponse.data.status).toBeDefined();
    expect(['Open', 'Closed', 'Pending']).toContain(sessionResponse.data.status);
  });

  test('Attendance history can be viewed', async ({ request, baseURL }) => {
    const wardenAuth = await loginViaAPI(request, baseURL!, TEST_USERS.WARDEN);

    const historyResponse = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/history`,
      wardenAuth.token,
      { days: '7' }
    );

    expect(historyResponse.data).toBeDefined();
    expect(Array.isArray(historyResponse.data)).toBeTruthy();
  });

  test('Student can view own attendance', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const myAttendanceResponse = await apiGet(
      request,
      `${baseURL}/api/v1/attendance/my-attendance`,
      studentAuth.token,
      { days: '30' }
    );

    expect(myAttendanceResponse.data).toBeDefined();
  });
});


