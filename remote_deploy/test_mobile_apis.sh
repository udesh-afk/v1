#!/bin/bash

# Mobile API Testing Script
# Tests all mobile API endpoints

BASE_URL="https://api.doceframework.com/api/v1"
KTC_URL="https://ktc.doceframework.com/api/v1"
TEST_PHONE="+919876543210"
TEST_OTP="123456"

echo "=========================================="
echo "Mobile API Endpoint Testing"
echo "=========================================="
echo ""

# Test 1: Central API Health
echo "1. Testing Central API Health..."
response=$(curl -s -X GET "${BASE_URL}/healthz" -H "Accept: application/json")
if echo "$response" | grep -q "ok"; then
    echo "   ✅ Central Health: OK"
else
    echo "   ❌ Central Health: FAILED"
    echo "   Response: $response"
fi
echo ""

# Test 2: Central API Tenants
echo "2. Testing Central API Tenants..."
response=$(curl -s -X GET "${BASE_URL}/tenants" -H "Accept: application/json")
if echo "$response" | grep -q "success"; then
    echo "   ✅ Central Tenants: OK"
else
    echo "   ❌ Central Tenants: FAILED"
    echo "   Response: $response"
fi
echo ""

# Test 3: KTC Tenant Health
echo "3. Testing KTC Tenant Health..."
response=$(curl -s -X GET "${KTC_URL}/healthz" -H "Accept: application/json")
if echo "$response" | grep -q "ok"; then
    echo "   ✅ KTC Health: OK"
else
    echo "   ❌ KTC Health: FAILED"
    echo "   Response: $response"
fi
echo ""

# Test 4: Send OTP
echo "4. Testing Send OTP..."
response=$(curl -s -X POST "${KTC_URL}/auth/send-otp" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json" \
    -d "{\"phone\":\"${TEST_PHONE}\"}")
if echo "$response" | grep -q "OTP\|message"; then
    echo "   ✅ Send OTP: OK"
    echo "   Response: $response"
else
    echo "   ❌ Send OTP: FAILED"
    echo "   Response: $response"
fi
echo ""

# Test 5: Verify OTP
echo "5. Testing Verify OTP..."
response=$(curl -s -X POST "${KTC_URL}/auth/verify-otp" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json" \
    -d "{\"phone\":\"${TEST_PHONE}\",\"otp\":\"${TEST_OTP}\"}")
if echo "$response" | grep -q "token\|user"; then
    TOKEN=$(echo "$response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    echo "   ✅ Verify OTP: OK"
    echo "   Token received: ${TOKEN:0:20}..."
else
    echo "   ❌ Verify OTP: FAILED"
    echo "   Response: $response"
    TOKEN=""
fi
echo ""

# Test 6: Get User (if token available)
if [ ! -z "$TOKEN" ]; then
    echo "6. Testing Get User (Auth Required)..."
    response=$(curl -s -X GET "${KTC_URL}/auth/me" \
        -H "Accept: application/json" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$response" | grep -q "user\|id"; then
        echo "   ✅ Get User: OK"
    else
        echo "   ❌ Get User: FAILED"
        echo "   Response: $response"
    fi
    echo ""
fi

# Test 7: Dashboard
if [ ! -z "$TOKEN" ]; then
    echo "7. Testing Dashboard..."
    response=$(curl -s -X GET "${KTC_URL}/dashboard" \
        -H "Accept: application/json" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$response" | grep -q "data\|dashboard"; then
        echo "   ✅ Dashboard: OK"
    else
        echo "   ❌ Dashboard: FAILED"
        echo "   Response: $response"
    fi
    echo ""
fi

# Test 8: Outpasses
if [ ! -z "$TOKEN" ]; then
    echo "8. Testing Outpasses..."
    response=$(curl -s -X GET "${KTC_URL}/outpasses" \
        -H "Accept: application/json" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$response" | grep -q "data\|outpasses\|[]"; then
        echo "   ✅ Outpasses: OK"
    else
        echo "   ❌ Outpasses: FAILED"
        echo "   Response: $response"
    fi
    echo ""
fi

# Test 9: Tickets
if [ ! -z "$TOKEN" ]; then
    echo "9. Testing Tickets..."
    response=$(curl -s -X GET "${KTC_URL}/tickets" \
        -H "Accept: application/json" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$response" | grep -q "data\|tickets\|[]"; then
        echo "   ✅ Tickets: OK"
    else
        echo "   ❌ Tickets: FAILED"
        echo "   Response: $response"
    fi
    echo ""
fi

# Test 10: Notices
if [ ! -z "$TOKEN" ]; then
    echo "10. Testing Notices..."
    response=$(curl -s -X GET "${KTC_URL}/notices" \
        -H "Accept: application/json" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$response" | grep -q "data\|notices\|[]"; then
        echo "   ✅ Notices: OK"
    else
        echo "   ❌ Notices: FAILED"
        echo "   Response: $response"
    fi
    echo ""
fi

echo "=========================================="
echo "Testing Complete"
echo "=========================================="

