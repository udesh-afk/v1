# Warden Mobile UAT Guide (P1)

## Overview
This guide covers the Warden mobile screens and workflows for attendance management in P1 mobile UX testing.

## Screens Implemented

### 1. AttendanceSessionToday (`src/screens/Warden/AttendanceSessionToday.tsx`)
**Purpose:** Display today's attendance session and available rooms

**Features:**
- Shows current attendance session details
- Displays session status (scheduled, active, closed)
- Shows hostel name, date, and time range
- Lists available rooms for marking
- Load rooms functionality
- Session status-based actions

**API Endpoints:**
- `GET /api/v1/attendance/session/today`
- `GET /api/v1/attendance/sessions/{id}/rooms`

### 2. RoomRoster (`src/screens/Warden/RoomRoster.tsx`)
**Purpose:** Mark attendance for students in a specific room

**Features:**
- Lists all students in the room
- Mark students as Present/Absent/Leave
- Submit room attendance when complete
- Shows submission status
- Real-time status updates
- Progress tracking (X/Y students marked)

**API Endpoints:**
- `GET /api/v1/attendance/sessions/{id}/rooms/{room}`
- `POST /api/v1/attendance/sessions/{id}/rooms/{room}/mark`
- `POST /api/v1/attendance/sessions/{id}/rooms/{room}/submit`

## Store (`src/store/warden.ts`)

**State Management:**
- `session`: Current attendance session
- `rooms`: Available rooms for the session
- `roster`: Current room roster data
- `loading`: Loading states for different operations
- `error`: Error message handling

**Actions:**
- `loadToday()`: Fetch today's attendance session
- `loadRooms(sessionId)`: Fetch rooms for session
- `loadRoster(sessionId, roomId)`: Fetch room roster
- `mark(sessionId, roomId, studentId, status)`: Mark student attendance
- `submitRoom(sessionId, roomId)`: Submit room attendance
- `clearError()`: Clear error state

## Testing Workflows

### Happy Path: Daily Attendance Marking
1. Navigate to AttendanceSessionToday screen
2. Verify today's session loads (should be active)
3. Tap "Load Rooms" button
4. Verify rooms list appears
5. Tap on a room to open RoomRoster
6. Mark 2-3 students as Present/Absent
7. Verify submit button becomes enabled
8. Tap "Submit Room" and confirm
9. Verify submission success

### Happy Path: Session Management
1. Navigate to AttendanceSessionToday screen
2. Check session status badge (should be "ACTIVE")
3. Verify session details (hostel, date, time)
4. Check session time is within current time
5. Verify "Load Rooms" button is available

### Edge Cases
1. **No Active Session:** Verify empty state message
2. **Closed Session:** Verify info message about closed session
3. **Partial Marking:** Mark some students, verify submit button state
4. **Network Errors:** Test error handling and retry mechanisms

## API Testing

### Manual Testing with curl

```bash
# Login as warden
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "warden.h1@demo.map.ac.in",
    "password": "demo123",
    "device_name": "P1-Testing"
  }'

# Get today's session
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8001/api/v1/attendance/session/today

# Get rooms for session
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8001/api/v1/attendance/sessions/SESSION_ID/rooms

# Get room roster
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8001/api/v1/attendance/sessions/SESSION_ID/rooms/ROOM_ID

# Mark student attendance
curl -X POST http://localhost:8001/api/v1/attendance/sessions/SESSION_ID/rooms/ROOM_ID/mark \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "STUDENT_ID",
    "status": "present"
  }'

# Submit room
curl -X POST http://localhost:8001/api/v1/attendance/sessions/SESSION_ID/rooms/ROOM_ID/submit \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Automated Testing
Run the provided script:
```bash
./docs/uat/mobile/scripts/warden-attendance-session.sh
```

## Expected Demo Data

After running `make demo`, you should have:
- **1 active attendance session** for today
- **2 rooms** with partially marked students
- **Mixed attendance marks** (present/absent) for testing

## Common Test Accounts

| Email | Password | Role | Hostel |
|-------|----------|------|--------|
| warden.h1@demo.map.ac.in | demo123 | Warden | Male Hostel |
| warden.h2@demo.map.ac.in | demo123 | Warden | Female Hostel |

## Validation Checklist

- [ ] AttendanceSessionToday loads today's session
- [ ] Session status displays correctly (active/scheduled/closed)
- [ ] Room loading works and displays room list
- [ ] RoomRoster loads student list correctly
- [ ] Student marking (Present/Absent/Leave) works
- [ ] Submit button enables when all students marked
- [ ] Room submission succeeds
- [ ] All dates formatted in Asia/Kolkata timezone
- [ ] Error handling displays user-friendly messages
- [ ] Loading states show appropriate indicators
- [ ] Confirmation dialogs work for submissions

## Status Flow

```
Student Statuses:
unmarked → present/absent/leave

Room Status:
partial_marking → all_marked → submitted

Session Status:
scheduled → active → closed
```

## Known Limitations

- No bulk marking operations (P1 scope)
- No attendance reports generation (P1 scope)
- Basic room submission workflow (enhancements planned for P2)
- No attendance history view (P1 scope)

## Troubleshooting

**Issue:** No active session found
**Solution:** Verify attendance session is created for today and status is 'active'

**Issue:** Room roster empty
**Solution:** Check if students are allocated to beds in the room

**Issue:** Marking fails
**Solution:** Verify student ID is correct and session is active

**Issue:** Submit button disabled
**Solution:** Ensure all students in the room are marked before submitting

**Issue:** Session time issues
**Solution:** Verify session times are set correctly in Asia/Kolkata timezone

## Performance Considerations

- Room roster loads all students at once (acceptable for P1)
- Real-time updates after marking (good UX)
- Optimistic UI updates for better responsiveness
- Error recovery with retry mechanisms
