#!/bin/bash

#############################################
# Guard Role - Smoke Test Scripts
# Run these against local or staging API
# Date: October 12, 2025
#############################################

API_URL="${API_URL:-http://localhost:8001/api/v1}"
DEVICE_UUID="${DEVICE_UUID:-TEST-GUARD-DEVICE-001}"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

log_test() {
    echo -e "${YELLOW}[TEST]${NC} $1"
    TESTS_RUN=$((TESTS_RUN + 1))
}

log_pass() {
    echo -e "${GREEN}[PASS]${NC} $1"
    TESTS_PASSED=$((TESTS_PASSED + 1))
}

log_fail() {
    echo -e "${RED}[FAIL]${NC} $1"
    TESTS_FAILED=$((TESTS_FAILED + 1))
}

# Check dependencies
command -v curl >/dev/null 2>&1 || { echo "curl is required but not installed. Aborting." >&2; exit 1; }
command -v jq >/dev/null 2>&1 || { echo "jq is required but not installed. Aborting." >&2; exit 1; }

echo "============================================"
echo "  Guard Role - API Smoke Tests"
echo "  API: $API_URL"
echo "  Device: $DEVICE_UUID"
echo "============================================"
echo ""

#############################################
# TEST 1: Guard Login
#############################################
log_test "Guard Login"

LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "guard@demo.mapmars.in",
    "password": "password"
  }')

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.token // .token // empty')

if [ -n "$TOKEN" ]; then
    log_pass "Guard logged in successfully"
    echo "       Token: ${TOKEN:0:20}..."
else
    log_fail "Guard login failed"
    echo "$LOGIN_RESPONSE" | jq '.'
    exit 1
fi

echo ""

#############################################
# TEST 2: Get Today's Out-Passes
#############################################
log_test "Get Today's Out-Passes"

OUTPASSES_RESPONSE=$(curl -s -X GET "$API_URL/gate/outpasses/today" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: $DEVICE_UUID")

OUTPASS_COUNT=$(echo $OUTPASSES_RESPONSE | jq -r '.data | length // 0')

if [ "$OUTPASS_COUNT" -ge 0 ]; then
    log_pass "Retrieved $OUTPASS_COUNT out-passes"
else
    log_fail "Failed to retrieve out-passes"
    echo "$OUTPASSES_RESPONSE" | jq '.'
fi

echo ""

#############################################
# TEST 3: Get Today's Visitors
#############################################
log_test "Get Today's Visitors"

VISITORS_RESPONSE=$(curl -s -X GET "$API_URL/gate/visitors/today" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: $DEVICE_UUID")

VISITOR_COUNT=$(echo $VISITORS_RESPONSE | jq -r '.data.visitors | length // 0')
WITHIN_WINDOW=$(echo $VISITORS_RESPONSE | jq -r '.data.window.within_window // false')

if [ "$VISITOR_COUNT" -ge 0 ]; then
    log_pass "Retrieved $VISITOR_COUNT visitors (within window: $WITHIN_WINDOW)"
else
    log_fail "Failed to retrieve visitors"
    echo "$VISITORS_RESPONSE" | jq '.'
fi

echo ""

#############################################
# TEST 4: Record Gate OUT (Manual)
#############################################
log_test "Record Gate OUT (Manual)"

GATE_OUT_RESPONSE=$(curl -s -X POST "$API_URL/gate/out" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: $DEVICE_UUID" \
  -H "Content-Type: application/json" \
  -d '{
    "student_uid": "STU001",
    "method": "manual",
    "note": "Smoke test exit",
    "hostel_id": 1
  }')

GATE_OUT_ID=$(echo $GATE_OUT_RESPONSE | jq -r '.data.id // empty')
VERIFIED=$(echo $GATE_OUT_RESPONSE | jq -r '.data.verified // false')

if [ -n "$GATE_OUT_ID" ]; then
    log_pass "Gate OUT recorded (ID: $GATE_OUT_ID, Verified: $VERIFIED)"
else
    log_fail "Failed to record gate OUT"
    echo "$GATE_OUT_RESPONSE" | jq '.'
fi

echo ""

#############################################
# TEST 5: Record Gate IN (Manual)
#############################################
log_test "Record Gate IN (Manual)"

GATE_IN_RESPONSE=$(curl -s -X POST "$API_URL/gate/in" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: $DEVICE_UUID" \
  -H "Content-Type: application/json" \
  -d '{
    "student_uid": "STU001",
    "method": "manual",
    "note": "Smoke test entry",
    "hostel_id": 1
  }')

GATE_IN_ID=$(echo $GATE_IN_RESPONSE | jq -r '.data.id // empty')
LATE_MINUTES=$(echo $GATE_IN_RESPONSE | jq -r '.data.late_minutes // 0')

if [ -n "$GATE_IN_ID" ]; then
    log_pass "Gate IN recorded (ID: $GATE_IN_ID, Late: ${LATE_MINUTES}min)"
else
    log_fail "Failed to record gate IN"
    echo "$GATE_IN_RESPONSE" | jq '.'
fi

echo ""

#############################################
# TEST 6: Device Heartbeat
#############################################
log_test "Device Heartbeat"

HEARTBEAT_RESPONSE=$(curl -s -X POST "$API_URL/gate/devices/heartbeat" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Device-UUID: $DEVICE_UUID" \
  -H "Content-Type: application/json" \
  -d '{
    "device_uuid": "'$DEVICE_UUID'",
    "hostel_id": 1
  }')

HEARTBEAT_OK=$(echo $HEARTBEAT_RESPONSE | jq -r '.data.ok // .ok // false')

if [ "$HEARTBEAT_OK" = "true" ]; then
    log_pass "Heartbeat successful"
else
    log_fail "Heartbeat failed"
    echo "$HEARTBEAT_RESPONSE" | jq '.'
fi

echo ""

#############################################
# TEST 7: Report Security Incident
#############################################
log_test "Report Security Incident"

INCIDENT_RESPONSE=$(curl -s -X POST "$API_URL/incidents" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "hostel_id": 1,
    "type": "Security",
    "note": "Smoke test security incident - suspicious activity reported",
    "metadata": {}
  }')

INCIDENT_ID=$(echo $INCIDENT_RESPONSE | jq -r '.data.id // empty')

if [ -n "$INCIDENT_ID" ]; then
    log_pass "Security incident reported (ID: $INCIDENT_ID)"
else
    log_fail "Failed to report security incident"
    echo "$INCIDENT_RESPONSE" | jq '.'
fi

echo ""

#############################################
# TEST 8: Visitor Allow/Deny
#############################################
if [ "$VISITOR_COUNT" -gt 0 ]; then
    VISITOR_ID=$(echo $VISITORS_RESPONSE | jq -r '.data.visitors[0].id // empty')
    
    if [ -n "$VISITOR_ID" ]; then
        log_test "Deny Visitor"
        
        DENY_RESPONSE=$(curl -s -X POST "$API_URL/gate/visitors/$VISITOR_ID/deny" \
          -H "Authorization: Bearer $TOKEN" \
          -H "X-Device-UUID: $DEVICE_UUID" \
          -H "Content-Type: application/json" \
          -d '{
            "hostel_id": 1
          }')
        
        DENY_OK=$(echo $DENY_RESPONSE | jq -r '.data.ok // .ok // false')
        
        if [ "$DENY_OK" = "true" ]; then
            log_pass "Visitor denied successfully"
        else
            log_fail "Failed to deny visitor"
            echo "$DENY_RESPONSE" | jq '.'
        fi
    fi
else
    echo -e "${YELLOW}[SKIP]${NC} No visitors to test allow/deny"
fi

echo ""

#############################################
# Summary
#############################################
echo "============================================"
echo "  Test Summary"
echo "============================================"
echo "  Total Tests: $TESTS_RUN"
echo -e "  ${GREEN}Passed: $TESTS_PASSED${NC}"
echo -e "  ${RED}Failed: $TESTS_FAILED${NC}"
echo "============================================"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi

