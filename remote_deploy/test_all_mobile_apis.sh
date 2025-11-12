#!/bin/bash

echo "=========================================="
echo "Mobile API Comprehensive Testing"
echo "=========================================="
echo ""

BASE_URL="https://api.doceframework.com/api/v1"
KTC_URL="https://ktc.doceframework.com/api/v1"
TEST_PHONE="+919876543210"
TEST_OTP="123456"

# Test 1: Central Health
echo "1. Central API Health..."
curl -s -X GET "${BASE_URL}/healthz" | grep -q "ok" && echo "   ✅ PASS" || echo "   ❌ FAIL"

# Test 2: Central Tenants
echo "2. Central API Tenants..."
curl -s -X GET "${BASE_URL}/tenants" | grep -q "success" && echo "   ✅ PASS" || echo "   ❌ FAIL"

# Test 3: KTC Health
echo "3. KTC Tenant Health..."
curl -s -X GET "${KTC_URL}/healthz" | grep -q "ok" && echo "   ✅ PASS" || echo "   ❌ FAIL"

# Test 4: Send OTP
echo "4. Send OTP..."
RESPONSE=$(curl -s -X POST "${KTC_URL}/auth/send-otp" \
    -H "Content-Type: application/json" \
    -d "{\"phone\":\"${TEST_PHONE}\"}")
if echo "$RESPONSE" | grep -q "OTP\|message"; then
    echo "   ✅ PASS"
else
    echo "   ❌ FAIL"
    echo "   Response: $RESPONSE"
fi

# Test 5: Verify OTP
echo "5. Verify OTP..."
RESPONSE=$(curl -s -X POST "${KTC_URL}/auth/verify-otp" \
    -H "Content-Type: application/json" \
    -d "{\"phone\":\"${TEST_PHONE}\",\"otp\":\"${TEST_OTP}\"}")
TOKEN=$(echo "$RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
if [ ! -z "$TOKEN" ]; then
    echo "   ✅ PASS (Token received)"
else
    echo "   ❌ FAIL"
    echo "   Response: $RESPONSE"
fi

# Test 6: Get User (if token available)
if [ ! -z "$TOKEN" ]; then
    echo "6. Get User (Auth Required)..."
    RESPONSE=$(curl -s -X GET "${KTC_URL}/auth/me" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$RESPONSE" | grep -q "user\|id"; then
        echo "   ✅ PASS"
    else
        echo "   ❌ FAIL"
    fi
    
    # Test 7: Dashboard
    echo "7. Dashboard..."
    RESPONSE=$(curl -s -X GET "${KTC_URL}/dashboard" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$RESPONSE" | grep -q "data\|dashboard\|success"; then
        echo "   ✅ PASS"
    else
        echo "   ❌ FAIL"
    fi
    
    # Test 8: Outpasses
    echo "8. Outpasses..."
    RESPONSE=$(curl -s -X GET "${KTC_URL}/outpasses" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$RESPONSE" | grep -q "data\|outpasses\|\[\]"; then
        echo "   ✅ PASS"
    else
        echo "   ❌ FAIL"
    fi
    
    # Test 9: Tickets
    echo "9. Tickets..."
    RESPONSE=$(curl -s -X GET "${KTC_URL}/tickets" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$RESPONSE" | grep -q "data\|tickets\|\[\]"; then
        echo "   ✅ PASS"
    else
        echo "   ❌ FAIL"
    fi
    
    # Test 10: Notices
    echo "10. Notices..."
    RESPONSE=$(curl -s -X GET "${KTC_URL}/notices" \
        -H "Authorization: Bearer ${TOKEN}")
    if echo "$RESPONSE" | grep -q "data\|notices\|\[\]"; then
        echo "   ✅ PASS"
    else
        echo "   ❌ FAIL"
    fi
fi

echo ""
echo "=========================================="
echo "Testing Complete"
echo "=========================================="

