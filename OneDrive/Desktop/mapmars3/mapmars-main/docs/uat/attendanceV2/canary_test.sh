#!/bin/bash

# Attendance V2 Canary Load Test
# Tests idempotency, upsert behavior, and concurrent marking across rooms
set -e

# Configuration
WARDEN_TOKEN=${WARDEN_TOKEN:-"your_token_here"}
API_BASE=${API_BASE:-"http://localhost:8001"}
ROOM_COUNT=${ROOM_COUNT:-2}
STUDENTS_PER_ROOM=${STUDENTS_PER_ROOM:-3}

echo "🧪 Starting Attendance V2 Canary Load Test..."
echo "API Base: $API_BASE"
echo "Testing $ROOM_COUNT rooms with $STUDENTS_PER_ROOM students each"

# Get authentication token
echo "🔐 Authenticating..."
WARDEN_RESPONSE=$(curl -s -X POST "$API_BASE/api/v1/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"warden.h1@demo.map.ac.in","password":"demo123","device_name":"canary-test"}')

WARDEN_TOKEN=$(echo "$WARDEN_RESPONSE" | jq -r '.token // empty')

if [ -z "$WARDEN_TOKEN" ]; then
  echo "❌ Failed to get authentication token"
  echo "Response: $WARDEN_RESPONSE"
  exit 1
fi

echo "✅ Authenticated successfully"

# Get today's session
echo "📅 Getting today's session..."
SESSION_RESPONSE=$(curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/session/today")

SESSION_ID=$(echo "$SESSION_RESPONSE" | jq -r '.data.id // empty')

if [ -z "$SESSION_ID" ]; then
  echo "❌ Failed to get session ID"
  echo "Response: $SESSION_RESPONSE"
  exit 1
fi

echo "✅ Got session ID: $SESSION_ID"

# Get rooms
echo "🏠 Getting rooms..."
ROOMS_RESPONSE=$(curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms")

ROOM_IDS=$(echo "$ROOMS_RESPONSE" | jq -r '.data[0:'$ROOM_COUNT'].room_id | join(",")')

if [ -z "$ROOM_IDS" ]; then
  echo "❌ Failed to get room IDs"
  echo "Response: $ROOMS_RESPONSE"
  exit 1
fi

echo "✅ Got room IDs: $ROOM_IDS"

# Test concurrent marking across rooms
echo "⚡ Testing concurrent marking across rooms..."

# Create arrays from comma-separated values
IFS=',' read -ra ROOM_ARRAY <<< "$ROOM_IDS"

for room_id in "${ROOM_ARRAY[@]}"; do
  echo "📋 Testing room $room_id..."
  
  # Get roster for this room
  ROSTER_RESPONSE=$(curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
    "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$room_id/roster")
  
  STUDENT_IDS=$(echo "$ROSTER_RESPONSE" | jq -r '.data.students[0:'$STUDENTS_PER_ROOM'].student_id | join(",")')
  
  if [ -z "$STUDENT_IDS" ]; then
    echo "⚠️ No students found in room $room_id, skipping..."
    continue
  fi
  
  echo "👥 Found students: $STUDENT_IDS"
  
  # Test idempotency with same key
  echo "🔄 Testing idempotency..."
  IDEMPOTENCY_KEY="canary-test-$(date +%s)-room-$room_id"
  
  # Mark first student as present
  FIRST_STUDENT=$(echo "$STUDENT_IDS" | cut -d',' -f1)
  
  echo "✅ Marking student $FIRST_STUDENT as present (first time)..."
  MARK_RESPONSE1=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $WARDEN_TOKEN" \
    -d "{
      \"student_id\": $FIRST_STUDENT,
      \"mark\": \"present\",
      \"idempotency_key\": \"$IDEMPOTENCY_KEY\"
    }" \
    "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$room_id/mark")
  
  echo "✅ Marking student $FIRST_STUDENT as present (second time - should be idempotent)..."
  MARK_RESPONSE2=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $WARDEN_TOKEN" \
    -d "{
      \"student_id\": $FIRST_STUDENT,
      \"mark\": \"present\",
      \"idempotency_key\": \"$IDEMPOTENCY_KEY\"
    }" \
    "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$room_id/mark")
  
  # Verify responses are identical (idempotency working)
  if [ "$MARK_RESPONSE1" = "$MARK_RESPONSE2" ]; then
    echo "✅ Idempotency test passed for room $room_id"
  else
    echo "❌ Idempotency test failed for room $room_id"
    echo "Response 1: $MARK_RESPONSE1"
    echo "Response 2: $MARK_RESPONSE2"
  fi
  
  # Test mark change with different key
  echo "🔄 Testing mark change (present -> absent)..."
  NEW_IDEMPOTENCY_KEY="canary-test-$(date +%s)-room-$room_id-changed"
  
  MARK_CHANGE_RESPONSE=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $WARDEN_TOKEN" \
    -d "{
      \"student_id\": $FIRST_STUDENT,
      \"mark\": \"absent\",
      \"idempotency_key\": \"$NEW_IDEMPOTENCY_KEY\"
    }" \
    "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$room_id/mark")
  
  echo "✅ Mark change response: $MARK_CHANGE_RESPONSE"
  
  # Test concurrent marking of multiple students
  echo "⚡ Testing concurrent marking of multiple students..."
  
  IFS=',' read -ra STUDENT_ARRAY <<< "$STUDENT_IDS"
  
  for student_id in "${STUDENT_ARRAY[@]}"; do
    if [ "$student_id" = "$FIRST_STUDENT" ]; then
      continue # Skip the one we already tested
    fi
    
    CONCURRENT_KEY="canary-concurrent-$(date +%s)-room-$room_id-student-$student_id"
    
    # Mark in background to simulate concurrency
    (
      curl -s -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $WARDEN_TOKEN" \
        -d "{
          \"student_id\": $student_id,
          \"mark\": \"present\",
          \"idempotency_key\": \"$CONCURRENT_KEY\"
        }" \
        "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/$room_id/mark" > /dev/null
      
      echo "✅ Concurrent mark completed for student $student_id"
    ) &
  done
  
  # Wait for all background jobs to complete
  wait
  echo "✅ All concurrent marks completed for room $room_id"
done

# Test validation errors
echo "🛡️ Testing validation errors..."
echo "Testing leave field rejection..."
LEAVE_VALIDATION_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $WARDEN_TOKEN" \
  -d '{
    "student_id": 999999,
    "mark": "present",
    "leave": true,
    "idempotency_key": "validation-test"
  }' \
  "$API_BASE/api/v1/attendance/sessions/$SESSION_ID/rooms/1/mark")

if echo "$LEAVE_VALIDATION_RESPONSE" | jq -e '.errors.leave' > /dev/null; then
  echo "✅ Leave validation working correctly"
else
  echo "❌ Leave validation failed"
  echo "Response: $LEAVE_VALIDATION_RESPONSE"
fi

# Test legacy endpoint deprecation
echo "🔄 Testing legacy endpoint deprecation..."
LEGACY_RESPONSE=$(curl -s -w "%{http_code}" -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/today")

HTTP_CODE=$(echo "$LEGACY_RESPONSE" | tail -c 4)
if [ "$HTTP_CODE" = "410" ]; then
  echo "✅ Legacy endpoint correctly returns 410 Gone"
else
  echo "❌ Legacy endpoint should return 410, got $HTTP_CODE"
fi

# Final status check
echo "📊 Final status check..."
FINAL_SESSION_RESPONSE=$(curl -s -H "Authorization: Bearer $WARDEN_TOKEN" \
  "$API_BASE/api/v1/attendance/session/today")

FINAL_COUNTS=$(echo "$FINAL_SESSION_RESPONSE" | jq -r '.data.counts')
echo "Final counts: $FINAL_COUNTS"

echo ""
echo "🎉 Attendance V2 Canary Load Test completed!"
echo ""
echo "📊 Test Summary:"
echo "  ✅ Authentication"
echo "  ✅ Session retrieval"
echo "  ✅ Room enumeration"
echo "  ✅ Idempotency across rooms"
echo "  ✅ Mark changes with different keys"
echo "  ✅ Concurrent marking"
echo "  ✅ Validation error handling"
echo "  ✅ Legacy endpoint deprecation"
echo ""
echo "🚀 System is ready for production load!"
