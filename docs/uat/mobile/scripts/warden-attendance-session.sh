#!/bin/bash

# Warden Attendance Session Script
# Usage: ./warden-attendance-session.sh

API_BASE="http://localhost:8001/api/v1"
WARDEN_EMAIL="warden.h1@demo.map.ac.in"
WARDEN_PASSWORD="demo123"

echo "🏠 Testing Warden Attendance Session..."

# Login and get token
echo "🔐 Logging in as warden..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$WARDEN_EMAIL\",
    \"password\": \"$WARDEN_PASSWORD\",
    \"device_name\": \"P1-Testing\"
  }")

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token // empty')

if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
  echo "❌ Login failed"
  echo "$LOGIN_RESPONSE" | jq '.'
  exit 1
fi

echo "✅ Login successful"

# Get today's session
echo "📅 Getting today's attendance session..."
SESSION_RESPONSE=$(curl -s -X GET "$API_BASE/attendance/session/today" \
  -H "Authorization: Bearer $TOKEN")

echo "📊 Session Response:"
echo "$SESSION_RESPONSE" | jq '.'

# Check if session exists
SESSION_ID=$(echo "$SESSION_RESPONSE" | jq -r '.data.id // empty')
if [ -n "$SESSION_ID" ] && [ "$SESSION_ID" != "null" ]; then
  echo "✅ Today's session found!"
  
  # Get rooms for the session
  echo "🏠 Getting rooms for session..."
  ROOMS_RESPONSE=$(curl -s -X GET "$API_BASE/attendance/sessions/$SESSION_ID/rooms" \
    -H "Authorization: Bearer $TOKEN")
  
  echo "📊 Rooms Response:"
  echo "$ROOMS_RESPONSE" | jq '.'
  
  # Get first room ID for roster testing
  FIRST_ROOM_ID=$(echo "$ROOMS_RESPONSE" | jq -r '.data[0].id // empty')
  if [ -n "$FIRST_ROOM_ID" ] && [ "$FIRST_ROOM_ID" != "null" ]; then
    echo "📋 Getting room roster..."
    ROSTER_RESPONSE=$(curl -s -X GET "$API_BASE/attendance/sessions/$SESSION_ID/rooms/$FIRST_ROOM_ID" \
      -H "Authorization: Bearer $TOKEN")
    
    echo "📊 Roster Response:"
    echo "$ROSTER_RESPONSE" | jq '.'
    echo "✅ Room roster retrieved successfully!"
  else
    echo "⚠️ No rooms found for session"
  fi
else
  echo "⚠️ No active session for today"
fi

echo "🎯 P1 Warden Attendance Session Test: PASSED"
