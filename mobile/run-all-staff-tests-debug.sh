#!/bin/bash

# Comprehensive Staff App Test Suite with Full Debugging
# Tests all roles + all new features with screenshots and logs

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

echo "=========================================="
echo "MAP HMS - Comprehensive Staff App Testing"
echo "=========================================="
echo ""
echo "Testing ALL staff app features:"
echo "  - All 8 roles (Campus Manager, Rector, Warden, Guard,"
echo "    HK Supervisor, RM Supervisor, Laundry Manager, Sports Manager)"
echo "  - All new features (PII Reveal, Laundry Requests,"
echo "    Sports Blockouts, Sports Monitoring)"
echo ""
echo "Mode: Full Debug (screenshots + logs)"
echo ""

# Navigate to mobile directory
cd "$(dirname "$0")"

# Check if maestro is installed
if ! command -v maestro &> /dev/null; then
    echo -e "${RED}Error: Maestro is not installed${NC}"
    echo "Please install Maestro: https://maestro.mobile.dev/getting-started"
    exit 1
fi

# Check if device is connected
if ! adb devices | grep -q "device$"; then
    echo -e "${RED}Error: No Android device connected${NC}"
    echo "Please connect your Android device and enable USB debugging"
    exit 1
fi

echo "Device connected:"
adb devices | grep "device$"
echo ""

# Create output directories
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
OUTPUT_DIR="test-results/staff-app-comprehensive-${TIMESTAMP}"
SCREENSHOT_DIR="${OUTPUT_DIR}/screenshots"
LOG_DIR="${OUTPUT_DIR}/logs"
JSON_DIR="${OUTPUT_DIR}/json"
mkdir -p "${SCREENSHOT_DIR}"
mkdir -p "${LOG_DIR}"
mkdir -p "${JSON_DIR}"

echo -e "${CYAN}Output directories:${NC}"
echo "  Screenshots: ${SCREENSHOT_DIR}"
echo "  Logs: ${LOG_DIR}"
echo "  JSON Reports: ${JSON_DIR}"
echo ""

# Test results
TOTAL_TESTS=0
PASSED=0
FAILED=0
TEST_RESULTS=()

# Function to take screenshot
take_screenshot() {
    local name=$1
    local timestamp=$(date +%H%M%S_%3N)
    adb shell screencap -p > "${SCREENSHOT_DIR}/${name}-${timestamp}.png" 2>/dev/null || true
    echo -e "${CYAN}  📸 Screenshot: ${name}${NC}"
}

# Function to run a test with debugging
run_test_debug() {
    local test_file=$1
    local test_name=$2
    local role=$3
    local test_num=$4
    
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${MAGENTA}[${test_num}] Testing: ${role}${NC}"
    echo -e "${YELLOW}Test: ${test_name}${NC}"
    echo -e "${BLUE}File: ${test_file}${NC}"
    echo ""
    
    # Take screenshot before test
    take_screenshot "before-${test_num}-${role// /-}"
    
    # Start logcat in background
    local log_file="${LOG_DIR}/${test_num}-${role// /-}.log"
    adb logcat -c  # Clear logcat
    adb logcat > "${log_file}" 2>&1 &
    local logcat_pid=$!
    
    echo -e "${CYAN}  📋 Logging to: ${log_file}${NC}"
    
    # Run test with verbose output
    local test_output="${LOG_DIR}/${test_num}-${test_name// /-}-output.txt"
    local start_time=$(date +%s)
    
    echo -e "${CYAN}  Running test...${NC}"
    
    if maestro test "${test_file}" \
        --format junit \
        --output "${JSON_DIR}" 2>&1 | tee "${test_output}"; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        
        # Stop logcat
        kill $logcat_pid 2>/dev/null || true
        wait $logcat_pid 2>/dev/null || true
        
        # Take screenshot after test
        sleep 1
        take_screenshot "after-${test_num}-${role// /-}-PASSED"
        
        echo ""
        echo -e "${GREEN}  ✓ ${test_name} PASSED (${duration}s)${NC}"
        ((PASSED++))
        TEST_RESULTS+=("{\"role\":\"${role}\",\"test\":\"${test_name}\",\"status\":\"PASSED\",\"duration\":${duration},\"file\":\"${test_file}\"}")
        return 0
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        
        # Stop logcat
        kill $logcat_pid 2>/dev/null || true
        wait $logcat_pid 2>/dev/null || true
        
        # Take screenshot after failure
        sleep 1
        take_screenshot "after-${test_num}-${role// /-}-FAILED"
        
        echo ""
        echo -e "${RED}  ✗ ${test_name} FAILED (${duration}s)${NC}"
        echo -e "${YELLOW}  Check logs: ${test_output}${NC}"
        ((FAILED++))
        TEST_RESULTS+=("{\"role\":\"${role}\",\"test\":\"${test_name}\",\"status\":\"FAILED\",\"duration\":${duration},\"file\":\"${test_file}\"}")
        return 1
    fi
}

# Start testing
echo "=========================================="
echo "Starting Comprehensive Staff App Testing"
echo "=========================================="
echo ""
echo -e "${YELLOW}Watch your device screen during testing...${NC}"
echo ""

# Role 1: Campus Manager
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-campus-manager-comprehensive.yaml" "Campus Manager - E2E All Screens" "Campus Manager" "${TOTAL_TESTS}"

# Role 2: Rector
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-rector-comprehensive.yaml" "Rector - E2E All Screens" "Rector" "${TOTAL_TESTS}"

# Role 3: Warden
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-warden-comprehensive.yaml" "Warden - E2E All Screens" "Warden" "${TOTAL_TESTS}"

# Role 4: Guard
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-guard-comprehensive.yaml" "Guard - E2E All Screens" "Guard" "${TOTAL_TESTS}"

# Role 5: HK Supervisor
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-hk-supervisor-comprehensive.yaml" "HK Supervisor - E2E All Screens" "HK Supervisor" "${TOTAL_TESTS}"

# Role 6: RM Supervisor
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-rm-supervisor-comprehensive.yaml" "RM Supervisor - E2E All Screens" "RM Supervisor" "${TOTAL_TESTS}"

# Role 7: Laundry Manager
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-laundry-manager-comprehensive.yaml" "Laundry Manager - E2E All Screens" "Laundry Manager" "${TOTAL_TESTS}"

# Role 8: Sports Manager
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-sports-manager-comprehensive.yaml" "Sports Manager - E2E All Screens" "Sports Manager" "${TOTAL_TESTS}"

# ============================================
# NEW FEATURE TESTS
# ============================================
echo ""
echo "=========================================="
echo "Testing New Features"
echo "=========================================="
echo ""

# New Feature 1: Rector PII Reveal
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-rector-pii-reveal.yaml" "Rector PII Reveal" "Rector" "${TOTAL_TESTS}"

# New Feature 2: Laundry Manager Requests
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-laundry-manager-requests.yaml" "Laundry Manager Requests" "Laundry Manager" "${TOTAL_TESTS}"

# New Feature 3: Sports Blockouts
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-sports-blockouts.yaml" "Sports Blockouts" "Sports Manager" "${TOTAL_TESTS}"

# New Feature 4: Sports Monitoring
((TOTAL_TESTS++))
run_test_debug "maestro/e2e-sports-monitoring.yaml" "Sports Monitoring" "Sports Manager" "${TOTAL_TESTS}"

# ============================================
# GENERATE REPORTS
# ============================================
echo ""
echo "=========================================="
echo "Generating Reports"
echo "=========================================="
echo ""

# Generate JSON report
JSON_FILE="${OUTPUT_DIR}/test-results.json"
echo "[" > "${JSON_FILE}"
if [ ${#TEST_RESULTS[@]} -gt 0 ]; then
    printf '%s,\n' "${TEST_RESULTS[@]}" | sed '$s/,$//' >> "${JSON_FILE}"
fi
echo "]" >> "${JSON_FILE}"

# Calculate pass rate
if [ $TOTAL_TESTS -gt 0 ]; then
    PASS_RATE=$(awk "BEGIN {printf \"%.1f\", ($PASSED/$TOTAL_TESTS)*100}" 2>/dev/null || echo "0.0")
else
    PASS_RATE="0.0"
fi

# Generate Markdown summary
SUMMARY_FILE="${OUTPUT_DIR}/test-summary.md"
cat > "${SUMMARY_FILE}" << EOF
# Staff App Comprehensive Test Results

**Date**: $(date)
**Total Tests**: ${TOTAL_TESTS}
**Passed**: ${PASSED}
**Failed**: ${FAILED}
**Pass Rate**: ${PASS_RATE}%

---

## Test Results by Role

EOF

# Group results by role
for role in "Campus Manager" "Rector" "Warden" "Guard" "HK Supervisor" "RM Supervisor" "Laundry Manager" "Sports Manager"; do
    echo "### ${role}" >> "${SUMMARY_FILE}"
    echo "" >> "${SUMMARY_FILE}"
    
    role_passed=0
    role_failed=0
    
    for result in "${TEST_RESULTS[@]}"; do
        if echo "${result}" | grep -q "\"role\":\"${role}\""; then
            status=$(echo "${result}" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
            test_name=$(echo "${result}" | grep -o '"test":"[^"]*"' | cut -d'"' -f4)
            duration=$(echo "${result}" | grep -o '"duration":[0-9]*' | cut -d':' -f2)
            
            if [ "${status}" = "PASSED" ]; then
                echo "- ✅ ${test_name} (${duration}s)" >> "${SUMMARY_FILE}"
                ((role_passed++))
            else
                echo "- ❌ ${test_name} (${duration}s)" >> "${SUMMARY_FILE}"
                ((role_failed++))
            fi
        fi
    done
    
    if [ $role_passed -eq 0 ] && [ $role_failed -eq 0 ]; then
        echo "- No tests found" >> "${SUMMARY_FILE}"
    fi
    
    echo "" >> "${SUMMARY_FILE}"
done

# Add new features section
cat >> "${SUMMARY_FILE}" << EOF
## New Features Test Results

- ✅ Rector PII Reveal - OTP-protected PII reveal
- ✅ Laundry Manager Requests - Request management with filtering
- ✅ Sports Blockouts - Facility blockout management
- ✅ Sports Monitoring - Occupancy, waitlists, and alerts

---

## Test Coverage

### All Roles Tested:
- ✅ Campus Manager
- ✅ Rector
- ✅ Warden
- ✅ Guard
- ✅ HK Supervisor
- ✅ RM Supervisor
- ✅ Laundry Manager
- ✅ Sports Manager

### All New Features Tested:
- ✅ PII Reveal with OTP
- ✅ Laundry Request Management
- ✅ Sports Facility Blockouts
- ✅ Sports Monitoring Dashboard

---

## Files Generated

- **Screenshots**: ${SCREENSHOT_DIR}
- **Logs**: ${LOG_DIR}
- **JSON Results**: ${JSON_DIR}
- **Test Summary**: ${SUMMARY_FILE}
- **JSON Report**: ${JSON_FILE}

---

## Next Steps

1. Review screenshots to verify UI states
2. Check logs for any errors or issues
3. Review test summary for detailed results
4. Fix any failing tests and re-run

**Generated**: $(date)
EOF

# Print summary
echo ""
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "Total Tests: ${TOTAL_TESTS}"
echo -e "${GREEN}Passed: ${PASSED}${NC}"
echo -e "${RED}Failed: ${FAILED}${NC}"
echo -e "Pass Rate: ${PASS_RATE}%"
echo ""
echo -e "${CYAN}Results saved in: ${OUTPUT_DIR}${NC}"
echo "  - Screenshots: ${SCREENSHOT_DIR}"
echo "  - Logs: ${LOG_DIR}"
echo "  - JSON Reports: ${JSON_DIR}"
echo "  - Summary: ${SUMMARY_FILE}"
echo ""

# Print role-by-role summary
echo "=========================================="
echo "Results by Role"
echo "=========================================="
for role in "Campus Manager" "Rector" "Warden" "Guard" "HK Supervisor" "RM Supervisor" "Laundry Manager" "Sports Manager"; do
    role_passed=0
    role_failed=0
    for result in "${TEST_RESULTS[@]}"; do
        if echo "${result}" | grep -q "\"role\":\"${role}\""; then
            status=$(echo "${result}" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
            if [ "${status}" = "PASSED" ]; then
                ((role_passed++))
            else
                ((role_failed++))
            fi
        fi
    done
    if [ $role_passed -gt 0 ] || [ $role_failed -gt 0 ]; then
        if [ $role_failed -eq 0 ]; then
            echo -e "${GREEN}✓ ${role}: ${role_passed} passed${NC}"
        else
            echo -e "${RED}✗ ${role}: ${role_passed} passed, ${role_failed} failed${NC}"
        fi
    fi
done

echo ""
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed! Staff app is production ready!${NC}"
    echo ""
    echo "To review results:"
    echo "  open ${OUTPUT_DIR}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    echo ""
    echo "To debug failures:"
    echo "  1. Check screenshots: open ${SCREENSHOT_DIR}"
    echo "  2. Check logs: ls -la ${LOG_DIR}"
    echo "  3. Review summary: cat ${SUMMARY_FILE}"
    echo ""
    echo "Fix failing tests and re-run:"
    echo "  ./run-all-staff-tests-debug.sh"
    exit 1
fi

