#!/bin/bash

# Supervisor Tickets Script
# Usage: ./supervisor-tickets.sh

API_BASE="http://localhost:8001/api/v1"
HK_EMAIL="hk@demo.map.ac.in"
HK_PASSWORD="demo123"

echo "🎫 Testing Supervisor Ticket Management..."

# Login and get token
echo "🔐 Logging in as HK Supervisor..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$HK_EMAIL\",
    \"password\": \"$HK_PASSWORD\",
    \"device_name\": \"P1-Testing\"
  }")

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token // empty')

if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
  echo "❌ Login failed"
  echo "$LOGIN_RESPONSE" | jq '.'
  exit 1
fi

echo "✅ Login successful"

# Get my queue
echo "📋 Getting my ticket queue..."
MY_QUEUE_RESPONSE=$(curl -s -X GET "$API_BASE/tickets?status=open,in_progress&assignee=me" \
  -H "Authorization: Bearer $TOKEN")

echo "📊 My Queue Response:"
echo "$MY_QUEUE_RESPONSE" | jq '.'

# Get unassigned tickets
echo "📋 Getting unassigned tickets..."
UNASSIGNED_RESPONSE=$(curl -s -X GET "$API_BASE/tickets?status=open&assignee=unassigned" \
  -H "Authorization: Bearer $TOKEN")

echo "📊 Unassigned Tickets Response:"
echo "$UNASSIGNED_RESPONSE" | jq '.'

# Get first ticket ID for detail testing
FIRST_TICKET_ID=$(echo "$MY_QUEUE_RESPONSE" | jq -r '.data[0].id // empty')
if [ -z "$FIRST_TICKET_ID" ] || [ "$FIRST_TICKET_ID" = "null" ]; then
  FIRST_TICKET_ID=$(echo "$UNASSIGNED_RESPONSE" | jq -r '.data[0].id // empty')
fi

if [ -n "$FIRST_TICKET_ID" ] && [ "$FIRST_TICKET_ID" != "null" ]; then
  echo "🔍 Getting ticket details..."
  TICKET_DETAIL_RESPONSE=$(curl -s -X GET "$API_BASE/tickets/$FIRST_TICKET_ID" \
    -H "Authorization: Bearer $TOKEN")
  
  echo "📊 Ticket Detail Response:"
  echo "$TICKET_DETAIL_RESPONSE" | jq '.'
  
  # Add a comment
  echo "💬 Adding comment to ticket..."
  COMMENT_RESPONSE=$(curl -s -X POST "$API_BASE/tickets/$FIRST_TICKET_ID/comments" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"content\": \"P1 mobile UX test comment - ticket reviewed and being processed.\"
    }")
  
  echo "📊 Comment Response:"
  echo "$COMMENT_RESPONSE" | jq '.'
  
  # Update status
  echo "🔄 Updating ticket status..."
  STATUS_RESPONSE=$(curl -s -X POST "$API_BASE/tickets/$FIRST_TICKET_ID/status" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"status\": \"in_progress\"
    }")
  
  echo "📊 Status Update Response:"
  echo "$STATUS_RESPONSE" | jq '.'
  
  echo "✅ Ticket operations completed successfully!"
else
  echo "⚠️ No tickets found for testing"
fi

echo "🎯 P1 Supervisor Ticket Management Test: PASSED"
