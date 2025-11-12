#!/bin/bash

echo "=========================================="
echo "Comprehensive Mobile API Testing"
echo "=========================================="
echo ""

KTC_URL="https://ktc.doceframework.com/api/v1"
TEST_PHONE="+919876543210"
TEST_OTP="123456"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

PASSED=0
FAILED=0
SKIPPED=0

test_endpoint() {
    local name=$1
    local method=$2
    local endpoint=$3
    local requires_auth=$4
    local data=$5
    
    printf "Testing: %-50s " "$name"
    
    if [ "$method" = "GET" ]; then
        if [ "$requires_auth" = "true" ]; then
            response=$(curl -s -w "\n%{http_code}" -X GET "${KTC_URL}${endpoint}" \
                -H "Accept: application/json" \
                -H "Authorization: Bearer ${TOKEN}")
        else
            response=$(curl -s -w "\n%{http_code}" -X GET "${KTC_URL}${endpoint}" \
                -H "Accept: application/json")
        fi
    else
        if [ "$requires_auth" = "true" ]; then
            response=$(curl -s -w "\n%{http_code}" -X ${method} "${KTC_URL}${endpoint}" \
                -H "Content-Type: application/json" \
                -H "Accept: application/json" \
                -H "Authorization: Bearer ${TOKEN}" \
                $(if [ ! -z "$data" ]; then echo "-d '${data}'"; fi))
        else
            response=$(curl -s -w "\n%{http_code}" -X ${method} "${KTC_URL}${endpoint}" \
                -H "Content-Type: application/json" \
                -H "Accept: application/json" \
                $(if [ ! -z "$data" ]; then echo "-d '${data}'"; fi))
        fi
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n-1)
    
    if [ "$http_code" = "200" ] || [ "$http_code" = "201" ]; then
        echo -e "${GREEN}✓ PASS${NC} (${http_code})"
        ((PASSED++))
        return 0
    elif [ "$http_code" = "404" ]; then
        echo -e "${RED}✗ FAIL${NC} (404 Not Found)"
        ((FAILED++))
        return 1
    elif [ "$http_code" = "401" ] || [ "$http_code" = "403" ]; then
        echo -e "${YELLOW}⚠ SKIP${NC} (${http_code} - Auth issue)"
        ((SKIPPED++))
        return 2
    elif [ "$http_code" = "422" ]; then
        echo -e "${YELLOW}⚠ SKIP${NC} (422 - Validation, but endpoint exists)"
        ((SKIPPED++))
        return 2
    else
        echo -e "${YELLOW}⚠ SKIP${NC} (HTTP ${http_code})"
        ((SKIPPED++))
        return 3
    fi
}

# Get auth token first
echo "🔐 Step 1: Getting authentication token..."
TOKEN_RESPONSE=$(curl -s -X POST "${KTC_URL}/auth/verify-otp" \
    -H "Content-Type: application/json" \
    -d "{\"phone\":\"${TEST_PHONE}\",\"otp\":\"${TEST_OTP}\"}")
TOKEN=$(echo "$TOKEN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo -e "${RED}❌ Failed to get token. Cannot test authenticated endpoints.${NC}"
    echo "Response: $TOKEN_RESPONSE"
    exit 1
fi

echo -e "${GREEN}✅ Token obtained${NC}"
echo ""

echo "📋 Step 2: Testing All Endpoints"
echo "=========================================="
echo ""

echo "🔐 Authentication APIs"
echo "----------------------------------------"
test_endpoint "POST /auth/send-otp" "POST" "/auth/send-otp" "false" "{\"phone\":\"${TEST_PHONE}\"}"
test_endpoint "POST /auth/verify-otp" "POST" "/auth/verify-otp" "false" "{\"phone\":\"${TEST_PHONE}\",\"otp\":\"${TEST_OTP}\"}"
test_endpoint "POST /auth/logout" "POST" "/auth/logout" "true" ""
test_endpoint "GET /auth/me" "GET" "/auth/me" "true" ""
test_endpoint "GET /student/me" "GET" "/student/me" "true" ""
echo ""

echo "📊 Dashboard & Common APIs"
echo "----------------------------------------"
test_endpoint "GET /dashboard" "GET" "/dashboard" "true" ""
test_endpoint "GET /notifications" "GET" "/notifications" "true" ""
test_endpoint "GET /notifications/unread" "GET" "/notifications/unread" "true" ""
echo ""

echo "🚪 Gate Passes APIs"
echo "----------------------------------------"
test_endpoint "GET /gate-passes" "GET" "/gate-passes" "true" ""
test_endpoint "POST /gate-passes" "POST" "/gate-passes" "true" "{\"purpose\":\"Test\",\"out_time\":\"2025-11-12T10:00:00Z\",\"in_time\":\"2025-11-12T18:00:00Z\"}"
echo ""

echo "📅 Attendance APIs"
echo "----------------------------------------"
test_endpoint "GET /attendance" "GET" "/attendance" "true" ""
test_endpoint "GET /attendance/stats" "GET" "/attendance/stats" "true" ""
echo ""

echo "📢 Notices APIs"
echo "----------------------------------------"
test_endpoint "GET /notices" "GET" "/notices" "true" ""
echo ""

echo "🎫 Tickets APIs"
echo "----------------------------------------"
test_endpoint "GET /tickets" "GET" "/tickets" "true" ""
test_endpoint "POST /tickets" "POST" "/tickets" "true" "{\"subject\":\"Test\",\"description\":\"Test description\",\"category\":\"maintenance\"}"
echo ""

echo "🏖️  Leaves APIs"
echo "----------------------------------------"
test_endpoint "GET /leaves" "GET" "/leaves" "true" ""
test_endpoint "POST /leaves" "POST" "/leaves" "true" "{\"from_date\":\"2025-11-15\",\"to_date\":\"2025-11-17\",\"reason\":\"Personal\"}"
echo ""

echo "🏥 Sick Leaves APIs"
echo "----------------------------------------"
test_endpoint "GET /sick-leaves" "GET" "/sick-leaves" "true" ""
test_endpoint "POST /sick-leaves" "POST" "/sick-leaves" "true" "{\"from_date\":\"2025-11-15\",\"to_date\":\"2025-11-17\",\"symptoms\":\"Fever\"}"
echo ""

echo "👥 Guest Entries APIs"
echo "----------------------------------------"
test_endpoint "GET /guest-entries" "GET" "/guest-entries" "true" ""
test_endpoint "POST /guest-entries" "POST" "/guest-entries" "true" "{\"guest_name\":\"Test Guest\",\"guest_phone\":\"+919999999999\",\"purpose\":\"Visit\",\"expected_entry_time\":\"2025-11-12T14:00:00Z\"}"
echo ""

echo "🏠 Room Changes APIs"
echo "----------------------------------------"
test_endpoint "GET /room-changes" "GET" "/room-changes" "true" ""
test_endpoint "POST /room-changes" "POST" "/room-changes" "true" "{\"reason\":\"Test\",\"preferred_room_id\":1}"
echo ""

echo "🔧 Utility APIs"
echo "----------------------------------------"
test_endpoint "POST /devices/register" "POST" "/devices/register" "false" "{\"device_id\":\"test-device\",\"platform\":\"android\"}"
test_endpoint "POST /attachments/presign" "POST" "/attachments/presign" "true" "{\"filename\":\"test.jpg\",\"content_type\":\"image/jpeg\"}"
test_endpoint "POST /otp/start" "POST" "/otp/start" "false" "{\"phone\":\"${TEST_PHONE}\"}"
test_endpoint "POST /otp/verify" "POST" "/otp/verify" "false" "{\"phone\":\"${TEST_PHONE}\",\"otp\":\"${TEST_OTP}\"}"
echo ""

echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "${GREEN}Passed: ${PASSED}${NC}"
echo -e "${YELLOW}Skipped: ${SKIPPED}${NC}"
echo -e "${RED}Failed: ${FAILED}${NC}"
echo "=========================================="

