#!/bin/bash

echo "=========================================="
echo "Mobile API Endpoint Verification"
echo "=========================================="
echo ""

KTC_URL="https://ktc.doceframework.com/api/v1"
TEST_PHONE="+919876543210"
TEST_OTP="123456"

# Get auth token first
echo "🔐 Getting authentication token..."
TOKEN_RESPONSE=$(curl -s -X POST "${KTC_URL}/auth/verify-otp" \
    -H "Content-Type: application/json" \
    -d "{\"phone\":\"${TEST_PHONE}\",\"otp\":\"${TEST_OTP}\"}")
TOKEN=$(echo "$TOKEN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ Failed to get token. Cannot test authenticated endpoints."
    echo "Response: $TOKEN_RESPONSE"
    exit 1
fi

echo "✅ Token obtained: ${TOKEN:0:30}..."
echo ""

# Function to test endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local requires_auth=$3
    local data=$4
    
    local headers="Content-Type: application/json"
    if [ "$requires_auth" = "true" ]; then
        headers="Content-Type: application/json\nAuthorization: Bearer ${TOKEN}"
    fi
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" -X GET "${KTC_URL}${endpoint}" \
            -H "Accept: application/json" \
            $(if [ "$requires_auth" = "true" ]; then echo "-H \"Authorization: Bearer ${TOKEN}\""; fi))
    else
        response=$(curl -s -w "\n%{http_code}" -X ${method} "${KTC_URL}${endpoint}" \
            -H "Content-Type: application/json" \
            -H "Accept: application/json" \
            $(if [ "$requires_auth" = "true" ]; then echo "-H \"Authorization: Bearer ${TOKEN}\""; fi) \
            $(if [ ! -z "$data" ]; then echo "-d '${data}'"; fi))
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n-1)
    
    if [ "$http_code" = "200" ] || [ "$http_code" = "201" ]; then
        echo "   ✅ ${method} ${endpoint} - OK (${http_code})"
        return 0
    elif [ "$http_code" = "404" ]; then
        echo "   ❌ ${method} ${endpoint} - NOT FOUND (404)"
        return 1
    elif [ "$http_code" = "401" ] || [ "$http_code" = "403" ]; then
        echo "   ⚠️  ${method} ${endpoint} - AUTH REQUIRED/FAILED (${http_code})"
        return 2
    else
        echo "   ⚠️  ${method} ${endpoint} - HTTP ${http_code}"
        echo "      Response: $(echo "$body" | head -c 100)"
        return 3
    fi
}

echo "📋 Testing Authentication APIs"
echo "----------------------------------------"
test_endpoint "POST" "/auth/send-otp" "false" "{\"phone\":\"${TEST_PHONE}\"}"
test_endpoint "POST" "/auth/verify-otp" "false" "{\"phone\":\"${TEST_PHONE}\",\"otp\":\"${TEST_OTP}\"}"
test_endpoint "POST" "/auth/logout" "true" ""
test_endpoint "GET" "/auth/me" "true" ""
test_endpoint "GET" "/student/me" "true" ""
echo ""

echo "📊 Testing Dashboard & Common APIs"
echo "----------------------------------------"
test_endpoint "GET" "/dashboard" "true" ""
# test_endpoint "GET" "/notifications" "true" ""  # Check if exists
echo ""

echo "🚪 Testing Gate Passes APIs"
echo "----------------------------------------"
test_endpoint "GET" "/gate-passes" "true" ""
test_endpoint "POST" "/gate-passes" "true" "{\"purpose\":\"test\",\"out_time\":\"2025-11-12T10:00:00Z\",\"in_time\":\"2025-11-12T18:00:00Z\"}"
# Test with a specific ID if available
echo ""

echo "📅 Testing Attendance APIs"
echo "----------------------------------------"
test_endpoint "GET" "/attendance" "true" ""
test_endpoint "GET" "/attendance/stats" "true" ""
echo ""

echo "📢 Testing Notices APIs"
echo "----------------------------------------"
test_endpoint "GET" "/notices" "true" ""
# Test with a specific ID if available
echo ""

echo "🎫 Testing Tickets APIs"
echo "----------------------------------------"
test_endpoint "GET" "/tickets" "true" ""
test_endpoint "POST" "/tickets" "true" "{\"subject\":\"Test Ticket\",\"description\":\"Test description\",\"category\":\"maintenance\"}"
# Test with a specific ticket ID if available
echo ""

echo "🏖️  Testing Leaves APIs"
echo "----------------------------------------"
test_endpoint "GET" "/leaves" "true" ""
test_endpoint "POST" "/leaves" "true" "{\"from_date\":\"2025-11-15\",\"to_date\":\"2025-11-17\",\"reason\":\"Personal\"}"
echo ""

echo "🏥 Testing Sick Leaves APIs"
echo "----------------------------------------"
test_endpoint "GET" "/sick-leaves" "true" ""
test_endpoint "POST" "/sick-leaves" "true" "{\"from_date\":\"2025-11-15\",\"to_date\":\"2025-11-17\",\"symptoms\":\"Fever\"}"
echo ""

echo "👥 Testing Guest Entries APIs"
echo "----------------------------------------"
test_endpoint "GET" "/guest-entries" "true" ""
test_endpoint "POST" "/guest-entries" "true" "{\"guest_name\":\"Test Guest\",\"guest_phone\":\"+919999999999\",\"purpose\":\"Visit\",\"expected_entry_time\":\"2025-11-12T14:00:00Z\"}"
echo ""

echo "🏠 Testing Room Changes APIs"
echo "----------------------------------------"
test_endpoint "GET" "/room-changes" "true" ""
test_endpoint "POST" "/room-changes" "true" "{\"reason\":\"Test room change\",\"preferred_room_id\":1}"
echo ""

echo "🔧 Testing Utility APIs"
echo "----------------------------------------"
test_endpoint "POST" "/devices/register" "false" "{\"device_id\":\"test-device-123\",\"platform\":\"android\",\"fcm_token\":\"test-token\"}"
test_endpoint "POST" "/attachments/presign" "true" "{\"filename\":\"test.jpg\",\"content_type\":\"image/jpeg\"}"
test_endpoint "POST" "/otp/start" "false" "{\"phone\":\"${TEST_PHONE}\"}"
test_endpoint "POST" "/otp/verify" "false" "{\"phone\":\"${TEST_PHONE}\",\"otp\":\"${TEST_OTP}\"}"
echo ""

echo "=========================================="
echo "Verification Complete"
echo "=========================================="

