#!/bin/bash

# Student Out-Pass Create Script
# Usage: ./student-outpass-create.sh

API_BASE="http://localhost:8001/api/v1"
STUDENT_EMAIL="aubrey15@example.net"
STUDENT_PASSWORD="demo123"

echo "🎓 Testing Student Out-Pass Creation..."

# Login and get token
echo "🔐 Logging in as student..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$STUDENT_EMAIL\",
    \"password\": \"$STUDENT_PASSWORD\",
    \"device_name\": \"P1-Testing\"
  }")

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token // empty')

if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
  echo "❌ Login failed"
  echo "$LOGIN_RESPONSE" | jq '.'
  exit 1
fi

echo "✅ Login successful"

# Create out-pass
echo "📝 Creating out-pass..."
OUTPASS_RESPONSE=$(curl -s -X POST "$API_BASE/outpasses" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"reason\": \"personal\",
    \"overnight\": false,
    \"note\": \"P1 mobile UX test out-pass\"
  }")

echo "📊 Out-Pass Creation Response:"
echo "$OUTPASS_RESPONSE" | jq '.'

# Check if creation was successful
STATUS=$(echo "$OUTPASS_RESPONSE" | jq -r '.data.status // empty')
if [ "$STATUS" = "pending" ]; then
  echo "✅ Out-pass created successfully!"
else
  echo "❌ Out-pass creation failed"
  exit 1
fi

echo "🎯 P1 Student Out-Pass Creation Test: PASSED"
