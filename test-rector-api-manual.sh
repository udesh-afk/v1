#!/bin/bash

# Rector API Manual Test Script
# Tests all Rector API endpoints

BASE_URL="http://localhost:8000"
EMAIL="rector@ashoka.edu"
PASSWORD="password"

echo "======================================"
echo "  Rector API Manual Test"
echo "======================================"
echo ""

# Step 1: Send OTP
echo "1. Sending OTP to Rector phone..."
SEND_OTP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/mobile/auth/send-otp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{\"phone\":\"+919876543210\",\"device_name\":\"UAT Test\"}")

echo "Send OTP Response: $SEND_OTP_RESPONSE"

# Extract OTP (local env returns it)
OTP=$(echo "$SEND_OTP_RESPONSE" | grep -o '"otp":"[^"]*"' | sed 's/"otp":"//;s/"//')

if [ -z "$OTP" ]; then
    echo "❌ OTP send failed"
    exit 1
fi

echo "OTP: $OTP"

# Step 2: Verify OTP to get token
echo "2. Verifying OTP..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/mobile/auth/verify-otp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{\"phone\":\"+919876543210\",\"otp\":\"$OTP\",\"device_name\":\"UAT Test\"}")

echo "Verify Response: $LOGIN_RESPONSE"

# Extract token
TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*"' | sed 's/"token":"//;s/"//')

if [ -z "$TOKEN" ]; then
    echo "❌ Login failed - no token received"
    exit 1
fi

echo "✅ Login successful"
echo "Token: ${TOKEN:0:50}..."
echo ""

# Step 2: Test Rector Dashboard
echo "2. Testing Rector Dashboard API..."
DASHBOARD_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v1/rector/dashboard" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" \
  -H "Host: ashoka.localhost")

echo "Dashboard Response:"
echo "$DASHBOARD_RESPONSE" | head -20
echo ""

# Step 3: Test Rector Approvals
echo "3. Testing Rector Approvals API..."
APPROVALS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v1/rector/approvals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" \
  -H "Host: ashoka.localhost")

echo "Approvals Response:"
echo "$APPROVALS_RESPONSE" | head -20
echo ""

# Step 4: Test Rector Incidents
echo "4. Testing Rector Incidents API..."
INCIDENTS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v1/rector/incidents" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" \
  -H "Host: ashoka.localhost")

echo "Incidents Response:"
echo "$INCIDENTS_RESPONSE" | head -20
echo ""

# Step 5: Test Rector Hostels Health
echo "5. Testing Rector Hostels Health API..."
HEALTH_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v1/rector/hostels/health" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" \
  -H "Host: ashoka.localhost")

echo "Hostels Health Response:"
echo "$HEALTH_RESPONSE" | head -20
echo ""

# Step 6: Test Rector Analytics
echo "6. Testing Rector Analytics API..."
ANALYTICS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v1/rector/analytics" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" \
  -H "Host: ashoka.localhost")

echo "Analytics Response:"
echo "$ANALYTICS_RESPONSE" | head -20
echo ""

echo "======================================"
echo "  Test Summary"
echo "======================================"

# Simple status check
check_status() {
    if echo "$1" | grep -q '"data"'; then
        echo "✅ $2: SUCCESS"
    elif echo "$1" | grep -q '404'; then
        echo "⚠️  $2: NOT IMPLEMENTED (404)"
    elif echo "$1" | grep -q '403'; then
        echo "❌ $2: FORBIDDEN (403)"
    elif echo "$1" | grep -q '500'; then
        echo "❌ $2: SERVER ERROR (500)"
    elif echo "$1" | grep -q 'error'; then
        echo "❌ $2: ERROR"
    else
        echo "⚠️  $2: UNKNOWN STATUS"
    fi
}

check_status "$DASHBOARD_RESPONSE" "Dashboard"
check_status "$APPROVALS_RESPONSE" "Approvals"
check_status "$INCIDENTS_RESPONSE" "Incidents"
check_status "$HEALTH_RESPONSE" "Hostels Health"
check_status "$ANALYTICS_RESPONSE" "Analytics"

echo ""
echo "Test completed!"

