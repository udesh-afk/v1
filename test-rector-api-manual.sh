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

# Step 1: Login to get token
echo "1. Logging in as Rector..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/v1/auth/login" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"device_name\":\"UAT Test\"}")

echo "Login Response: $LOGIN_RESPONSE"

# Extract token (basic parsing)
TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*"' | sed 's/"token":"//;s/"//')

if [ -z "$TOKEN" ]; then
    echo "❌ Login failed - no token received"
    echo "Response: $LOGIN_RESPONSE"
    exit 1
fi

echo "✅ Login successful"
echo "Token: ${TOKEN:0:50}..."
echo ""

# Step 2: Test Rector Dashboard
echo "2. Testing Rector Dashboard API..."
DASHBOARD_RESPONSE=$(curl -s -X GET "$BASE_URL/v1/rector/dashboard" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json")

echo "Dashboard Response:"
echo "$DASHBOARD_RESPONSE" | head -20
echo ""

# Step 3: Test Rector Approvals
echo "3. Testing Rector Approvals API..."
APPROVALS_RESPONSE=$(curl -s -X GET "$BASE_URL/v1/rector/approvals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json")

echo "Approvals Response:"
echo "$APPROVALS_RESPONSE" | head -20
echo ""

# Step 4: Test Rector Incidents
echo "4. Testing Rector Incidents API..."
INCIDENTS_RESPONSE=$(curl -s -X GET "$BASE_URL/v1/rector/incidents" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json")

echo "Incidents Response:"
echo "$INCIDENTS_RESPONSE" | head -20
echo ""

# Step 5: Test Rector Hostels Health
echo "5. Testing Rector Hostels Health API..."
HEALTH_RESPONSE=$(curl -s -X GET "$BASE_URL/v1/rector/hostels/health" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json")

echo "Hostels Health Response:"
echo "$HEALTH_RESPONSE" | head -20
echo ""

# Step 6: Test Rector Analytics
echo "6. Testing Rector Analytics API..."
ANALYTICS_RESPONSE=$(curl -s -X GET "$BASE_URL/v1/rector/analytics" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json")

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

