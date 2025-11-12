# Attendance V2 Smoke Tests

This document provides smoke test scripts and scenarios for the Attendance V2 implementation.

## Prerequisites

1. Ensure `FEATURE_ATTENDANCE_V2=true` in your environment
2. Run migrations to create the `attendance_sessions` table
3. Backfill attendance sessions: `php artisan hms:attendance:backfill --days=14`
4. Have a valid warden authentication token

## Environment Variables

```bash
# Set these before running tests
export WARDEN_TOKEN="your_warden_bearer_token"
export API_BASE="http://localhost:8001"
export SESSION_ID="123"  # Will be obtained from today endpoint
export ROOM_ID="456"     # Will be obtained from rooms endpoint
```

## Smoke Test Scripts

### 1. Get Today's Session

```bash
# Get today's attendance session
curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/session/today" | jq .

# Expected response structure:
# {
#   "data": {
#     "id": 123,
#     "hostel_id": 17,
#     "date": "2025-10-08",
#     "window": {
#       "start": "2025-10-08T19:00:00+05:30",
#       "end": "2025-10-08T21:00:00+05:30"
#     },
#     "status": "active",
#     "counts": {
#       "total": 126,
#       "present": 84,
#       "absent": 32,
#       "unmarked": 10
#     }
#   }
# }
```

### 2. Get Rooms for Session

```bash
# Get rooms for the session
curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms" | jq .

# Expected response structure:
# {
#   "data": [
#     {
#       "room_id": 501,
#       "room": "A-101",
#       "total": 3,
#       "marked": 2,
#       "present": 2,
#       "absent": 0,
#       "percent_complete": 66.7
#     }
#   ]
# }
```

### 3. Get Room Roster

```bash
# Get roster for a specific room
curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$ROOM_ID/roster" | jq .

# Expected response structure:
# {
#   "data": {
#     "room": "A-101",
#     "students": [
#       {
#         "student_id": 9001,
#         "name": "Ananya Rao",
#         "mark": "present",
#         "leave": false,
#         "uid_masked": "****1923"
#       }
#     ]
#   }
# }
```

### 4. Mark Student Attendance

```bash
# Mark a student as present
curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $WARDEN_TOKEN" \
  -d '{
    "student_id": 9001,
    "mark": "present",
    "idempotency_key": "mark-123-456-9001-1234567890"
  }' \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$ROOM_ID/mark" | jq .

# Expected response:
# {
#   "ok": true,
#   "counts": {
#     "present": 1,
#     "absent": 0,
#     "unmarked": 2
#   }
# }

# Mark a student as absent
curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $WARDEN_TOKEN" \
  -d '{
    "student_id": 9002,
    "mark": "absent",
    "idempotency_key": "mark-123-456-9002-1234567891"
  }' \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$ROOM_ID/mark" | jq .
```

### 5. Submit Room Attendance

```bash
# Submit room attendance (only when all students are marked)
curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $WARDEN_TOKEN" \
  -d '{}' \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$ROOM_ID/submit" | jq .

# Expected response:
# {
#   "ok": true,
#   "locked": true
# }
```

### 6. Test Idempotency

```bash
# Test that marking with the same idempotency key is safe
curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $WARDEN_TOKEN" \
  -d '{
    "student_id": 9001,
    "mark": "present",
    "idempotency_key": "same-key-123"
  }' \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$ROOM_ID/mark" | jq .

# Run the same request again - should not create duplicate records
curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $WARDEN_TOKEN" \
  -d '{
    "student_id": 9001,
    "mark": "present",
    "idempotency_key": "same-key-123"
  }' \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$ROOM_ID/mark" | jq .
```

### 7. Test Legacy Endpoint Deprecation

```bash
# Test that legacy endpoints return 410 Gone
curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/today" | jq .

# Expected response:
# {
#   "message": "This endpoint is deprecated",
#   "location": "/api/v1/attendance/session/today"
# }
# Status: 410 Gone
```

## Complete Smoke Test Script

```bash
#!/bin/bash

# Attendance V2 Complete Smoke Test
set -e

# Configuration
WARDEN_TOKEN=${WARDEN_TOKEN:-"your_token_here"}
API_BASE=${API_BASE:-"http://localhost:8001"}

echo "🧪 Starting Attendance V2 Smoke Tests..."
echo "API Base: $API_BASE"

# Test 1: Get today's session
echo "📅 Testing today's session endpoint..."
SESSION_RESPONSE=$(curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/v1/attendance/session/today")

SESSION_ID=$(echo "$SESSION_RESPONSE" | jq -r '.data.id // empty')

if [ -z "$SESSION_ID" ]; then
  echo "❌ Failed to get session ID from today endpoint"
  echo "Response: $SESSION_RESPONSE"
  exit 1
fi

echo "✅ Got session ID: $SESSION_ID"

# Test 2: Get rooms
echo "🏠 Testing rooms endpoint..."
ROOMS_RESPONSE=$(curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/v1/attendance/sessions/$SESSION_ID/rooms")

ROOM_ID=$(echo "$ROOMS_RESPONSE" | jq -r '.data[0].room_id // empty')

if [ -z "$ROOM_ID" ]; then
  echo "❌ Failed to get room ID from rooms endpoint"
  echo "Response: $ROOMS_RESPONSE"
  exit 1
fi

echo "✅ Got room ID: $ROOM_ID"

# Test 3: Get roster
echo "👥 Testing roster endpoint..."
ROSTER_RESPONSE=$(curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/v1/attendance/sessions/$SESSION_ID/rooms/$ROOM_ID/roster")

STUDENT_ID=$(echo "$ROSTER_RESPONSE" | jq -r '.data.students[0].student_id // empty')

if [ -z "$STUDENT_ID" ]; then
  echo "❌ Failed to get student ID from roster endpoint"
  echo "Response: $ROSTER_RESPONSE"
  exit 1
fi

echo "✅ Got student ID: $STUDENT_ID"

# Test 4: Mark attendance
echo "✅ Testing mark attendance endpoint..."
MARK_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $WARDEN_TOKEN" \
  -d "{
    \"student_id\": $STUDENT_ID,
    \"mark\": \"present\",
    \"idempotency_key\": \"smoke-test-$(date +%s)\"
  }" \
  "$API_BASE/api/v1/v1/attendance/sessions/$SESSION_ID/rooms/$ROOM_ID/mark")

MARK_OK=$(echo "$MARK_RESPONSE" | jq -r '.ok // false')

if [ "$MARK_OK" != "true" ]; then
  echo "❌ Failed to mark attendance"
  echo "Response: $MARK_RESPONSE"
  exit 1
fi

echo "✅ Successfully marked attendance"

# Test 5: Test legacy deprecation
echo "🔄 Testing legacy endpoint deprecation..."
LEGACY_RESPONSE=$(curl -s -w "%{http_code}" -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/today")

HTTP_CODE=$(echo "$LEGACY_RESPONSE" | tail -c 4)
LEGACY_BODY=$(echo "$LEGACY_RESPONSE" | head -c -4)

if [ "$HTTP_CODE" != "410" ]; then
  echo "❌ Legacy endpoint should return 410, got $HTTP_CODE"
  echo "Response: $LEGACY_BODY"
  exit 1
fi

echo "✅ Legacy endpoint correctly returns 410 Gone"

echo "🎉 All Attendance V2 smoke tests passed!"
```

## Manual Testing Scenarios

### Scenario 1: Normal Attendance Flow

1. **Setup**: Ensure a session is active for today
2. **Load Session**: Verify today's session loads with correct window times
3. **Load Rooms**: Check that rooms show progress percentages
4. **Load Roster**: Verify student list with masked UIDs
5. **Mark Students**: Mark some students as present/absent
6. **Submit Room**: Submit when all students are marked
7. **Verify**: Check that room is locked and cannot be resubmitted

### Scenario 2: Offline/Network Issues

1. **Mark Attendance**: Try marking attendance while offline
2. **Queue Verification**: Check that requests are queued for retry
3. **Reconnect**: Verify queued requests are sent when online
4. **Idempotency**: Ensure no duplicate records are created

### Scenario 3: Edge Cases

1. **Empty Room**: Test with rooms that have no students
2. **Invalid Student**: Try marking student not in the room
3. **Leave Payload**: Verify leave field is rejected in mark payload
4. **Early Submit**: Try submitting before all students are marked

## Expected Behaviors

### ✅ Success Cases

- All endpoints return expected JSON structure
- Status codes match specification (200, 404, 410, etc.)
- Idempotency keys prevent duplicate records
- Progress percentages are calculated correctly
- Room submission locks the room
- Legacy endpoints return 410 with redirect location

### ❌ Error Cases

- Invalid authentication returns 401
- Missing session returns 404
- Unauthorized access returns 403
- Invalid payload returns 422 with validation errors
- Student not in room returns 404
- Early room submission returns 400

## Performance Expectations

- Today's session endpoint: < 200ms
- Rooms endpoint: < 300ms
- Roster endpoint: < 400ms
- Mark endpoint: < 500ms
- Submit endpoint: < 300ms

## Troubleshooting

### Common Issues

1. **Session Not Found**: Run backfill command to create sessions
2. **No Rooms**: Ensure rooms have students assigned
3. **Authentication Errors**: Verify token is valid and has warden permissions
4. **Feature Flag**: Ensure `FEATURE_ATTENDANCE_V2=true`

### Debug Commands

```bash
# Check feature flags
php artisan tinker
>>> config('features.attendance_v2')

# Check sessions
php artisan tinker
>>> \App\Domain\Attendance\Models\AttendanceSessionV2::today()->get()

# Check attendance logs
php artisan tinker
>>> \App\Models\AttendanceLog::latest()->take(5)->get()
```
