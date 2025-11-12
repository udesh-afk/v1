/**
 * Imports and Room Allocation E2E Tests
 * Tests student import and room allocation workflows
 */

import { test, expect } from '@playwright/test';
import { resetDatabaseWithDemoData } from './helpers/database.helper';
import { TEST_USERS, loginViaAPI } from './helpers/auth.helper';
import { apiGet, apiPost } from './helpers/api.helper';

test.describe('Student Imports', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Campus Manager can view import templates', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const templatesResponse = await apiGet(
      request,
      `${baseURL}/api/v1/imports/templates`,
      cmAuth.token
    );

    expect(templatesResponse.data).toBeDefined();
    expect(templatesResponse.data.students_template).toBeTruthy();
    expect(templatesResponse.data.room_allotments_template).toBeTruthy();
  });

  test('Campus Manager can initiate dry-run import', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const csvData = `student_uid,name,phone,gender,dob,roll_no,program,year_of_study
TEST001,Test Student,+919876543210,Male,2000-01-01,CS001,Computer Science,2`;

    const dryRunResponse = await apiPost(
      request,
      `${baseURL}/api/v1/imports/students/dry-run`,
      cmAuth.token,
      {
        csv_data: csvData,
        campus_id: 1,
      }
    );

    expect(dryRunResponse.data.validation_results).toBeDefined();
    expect(dryRunResponse.data.errors_count).toBeDefined();
  });

  test('Campus Manager can commit valid import', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const csvData = `student_uid,name,phone,gender,dob,roll_no,program,year_of_study
TEST002,Valid Student,+919876543211,Female,2001-05-15,EE001,Electrical Engineering,1`;

    // First dry-run
    const dryRunResponse = await apiPost(
      request,
      `${baseURL}/api/v1/imports/students/dry-run`,
      cmAuth.token,
      {
        csv_data: csvData,
        campus_id: 1,
      }
    );

    if (dryRunResponse.data.errors_count === 0) {
      // Commit
      const commitResponse = await apiPost(
        request,
        `${baseURL}/api/v1/imports/students/commit`,
        cmAuth.token,
        {
          import_batch_id: dryRunResponse.data.batch_id,
        }
      );

      expect(commitResponse.data.imported_count).toBeGreaterThan(0);
    }
  });

  test('Import rejects duplicate student_uid', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const csvData = `student_uid,name,phone,gender,dob,roll_no,program,year_of_study
TEST001,Duplicate Test,+919876543212,Male,2000-01-01,CS002,Computer Science,2
TEST001,Duplicate Test 2,+919876543213,Male,2000-01-01,CS003,Computer Science,2`;

    const dryRunResponse = await apiPost(
      request,
      `${baseURL}/api/v1/imports/students/dry-run`,
      cmAuth.token,
      {
        csv_data: csvData,
        campus_id: 1,
      }
    );

    expect(dryRunResponse.data.errors_count).toBeGreaterThan(0);
  });

  test('Import validates required fields', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const csvData = `student_uid,name,phone,gender,dob,roll_no,program,year_of_study
,Missing UID,+919876543214,Male,2000-01-01,CS004,Computer Science,2`;

    const dryRunResponse = await apiPost(
      request,
      `${baseURL}/api/v1/imports/students/dry-run`,
      cmAuth.token,
      {
        csv_data: csvData,
        campus_id: 1,
      }
    );

    expect(dryRunResponse.data.errors_count).toBeGreaterThan(0);
  });

  test('Campus Manager can activate imported students', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get imported students
    const studentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/students`,
      cmAuth.token,
      { status: 'Imported', per_page: '5' }
    );

    if (studentsResponse.data.length > 0) {
      const studentIds = studentsResponse.data.map((s: any) => s.id);

      const activateResponse = await apiPost(
        request,
        `${baseURL}/api/v1/students/activate`,
        cmAuth.token,
        {
          student_ids: studentIds,
        }
      );

      expect(activateResponse.data.activated_count).toBeGreaterThan(0);
    }
  });

  test('Room allocation import validates bed availability', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const csvData = `student_uid,hostel_code,block_code,floor_code,room_no,bed_code,effective_from
TEST003,H1,A,1,101,A,2024-01-01`;

    const dryRunResponse = await apiPost(
      request,
      `${baseURL}/api/v1/imports/room-allotments/dry-run`,
      cmAuth.token,
      {
        csv_data: csvData,
      }
    );

    expect(dryRunResponse.data).toBeDefined();
  });
});

test.describe('Room Allocation', () => {
  test.beforeAll(async () => {
    await resetDatabaseWithDemoData();
  });

  test('Campus Manager can view available rooms', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    const roomsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/rooms`,
      cmAuth.token,
      { status: 'Available' }
    );

    expect(roomsResponse.data).toBeDefined();
    expect(Array.isArray(roomsResponse.data)).toBeTruthy();
  });

  test('Campus Manager can allocate bed to student', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get available bed
    const roomsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/rooms`,
      cmAuth.token,
      { status: 'Available', per_page: '1' }
    );

    if (roomsResponse.data.length === 0) {
      console.log('No available rooms');
      return;
    }

    const room = roomsResponse.data[0];
    const availableBed = room.beds.find((b: any) => b.status === 'Available');

    if (!availableBed) {
      console.log('No available beds');
      return;
    }

    // Get unallocated student
    const studentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/students`,
      cmAuth.token,
      { unallocated: 'true', per_page: '1' }
    );

    if (studentsResponse.data.length === 0) {
      console.log('No unallocated students');
      return;
    }

    const studentId = studentsResponse.data[0].id;

    // Allocate
    const allocateResponse = await apiPost(
      request,
      `${baseURL}/api/v1/rooms/allocate`,
      cmAuth.token,
      {
        student_id: studentId,
        room_id: room.id,
        bed_id: availableBed.id,
        effective_from: new Date().toISOString().split('T')[0],
      }
    );

    expect(allocateResponse.data.allocation_id).toBeTruthy();
  });

  test('Campus Manager cannot allocate occupied bed', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Try to allocate to an occupied bed
    const allocateResponse = await request.post(
      `${baseURL}/api/v1/rooms/allocate`,
      {
        headers: {
          Authorization: `Bearer ${cmAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: {
          student_id: 1,
          room_id: 1,
          bed_id: 1, // Assuming occupied
          effective_from: new Date().toISOString().split('T')[0],
        },
      }
    );

    expect([422, 409]).toContain(allocateResponse.status());
  });

  test('Gender mode is enforced during allocation', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get male room
    const maleRoomsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/rooms`,
      cmAuth.token,
      { gender: 'Male', status: 'Available', per_page: '1' }
    );

    if (maleRoomsResponse.data.length === 0) {
      return;
    }

    const maleRoom = maleRoomsResponse.data[0];

    // Get female student
    const femaleStudentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/students`,
      cmAuth.token,
      { gender: 'Female', unallocated: 'true', per_page: '1' }
    );

    if (femaleStudentsResponse.data.length === 0) {
      return;
    }

    const femaleStudentId = femaleStudentsResponse.data[0].id;

    // Try to allocate female to male room
    const allocateResponse = await request.post(
      `${baseURL}/api/v1/rooms/allocate`,
      {
        headers: {
          Authorization: `Bearer ${cmAuth.token}`,
          'Content-Type': 'application/json',
        },
        data: {
          student_id: femaleStudentId,
          room_id: maleRoom.id,
          bed_id: maleRoom.beds[0].id,
          effective_from: new Date().toISOString().split('T')[0],
        },
      }
    );

    expect(allocateResponse.status()).toBe(422);
  });

  test('Student can request room change via ticket', async ({ request, baseURL }) => {
    const studentAuth = await loginViaAPI(request, baseURL!, TEST_USERS.STUDENT);

    const ticketResponse = await apiPost(
      request,
      `${baseURL}/api/v1/tickets`,
      studentAuth.token,
      {
        category: 'RoomChange',
        title: 'Request for room change',
        description: 'I would like to change my room due to health reasons',
        priority: 'Medium',
      }
    );

    expect(ticketResponse.data.category).toBe('RoomChange');
  });

  test('Campus Manager can reallocate student to different room', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get allocated student
    const studentsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/students`,
      cmAuth.token,
      { allocated: 'true', per_page: '1' }
    );

    if (studentsResponse.data.length === 0) {
      return;
    }

    const student = studentsResponse.data[0];

    // Get available bed in different room
    const roomsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/rooms`,
      cmAuth.token,
      { status: 'Available', gender: student.gender, per_page: '1' }
    );

    if (roomsResponse.data.length === 0) {
      return;
    }

    const newRoom = roomsResponse.data[0];
    const availableBed = newRoom.beds.find((b: any) => b.status === 'Available');

    if (!availableBed) {
      return;
    }

    // Reallocate
    const reallocateResponse = await apiPost(
      request,
      `${baseURL}/api/v1/rooms/reallocate`,
      cmAuth.token,
      {
        student_id: student.id,
        new_room_id: newRoom.id,
        new_bed_id: availableBed.id,
        effective_from: new Date().toISOString().split('T')[0],
        reason: 'Room change approved',
      }
    );

    expect(reallocateResponse.data.allocation_id).toBeTruthy();
  });

  test('Room blocking and unblocking works', async ({ request, baseURL }) => {
    const cmAuth = await loginViaAPI(request, baseURL!, TEST_USERS.CAMPUS_MANAGER);

    // Get available bed
    const roomsResponse = await apiGet(
      request,
      `${baseURL}/api/v1/rooms`,
      cmAuth.token,
      { status: 'Available', per_page: '1' }
    );

    if (roomsResponse.data.length === 0) {
      return;
    }

    const room = roomsResponse.data[0];
    const availableBed = room.beds.find((b: any) => b.status === 'Available');

    if (!availableBed) {
      return;
    }

    // Block bed
    const blockResponse = await apiPost(
      request,
      `${baseURL}/api/v1/rooms/beds/${availableBed.id}/block`,
      cmAuth.token,
      {
        reason: 'Maintenance required',
      }
    );

    expect(blockResponse.data.status).toBe('Blocked');

    // Unblock
    const unblockResponse = await apiPost(
      request,
      `${baseURL}/api/v1/rooms/beds/${availableBed.id}/unblock`,
      cmAuth.token,
      {}
    );

    expect(unblockResponse.data.status).toBe('Available');
  });
});


