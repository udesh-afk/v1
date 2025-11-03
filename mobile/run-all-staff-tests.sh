#!/bin/bash

# Comprehensive Staff App Test Suite
# Tests all 8 roles with full feature coverage
# Generates detailed test results report

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test results
TOTAL_TESTS=0
PASSED=0
FAILED=0
TEST_RESULTS=()

# Output file
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
OUTPUT_DIR="test-results"
OUTPUT_FILE="${OUTPUT_DIR}/staff-test-results-${TIMESTAMP}.json"
SUMMARY_FILE="${OUTPUT_DIR}/staff-test-summary-${TIMESTAMP}.md"

# Create output directory
mkdir -p "${OUTPUT_DIR}"

echo "=========================================="
echo "MAP HMS - Comprehensive Staff App Test Suite"
echo "=========================================="
echo ""
echo "Date: $(date)"
echo "Output: ${OUTPUT_FILE}"
echo ""

# Function to run a test
run_test() {
    local test_file=$1
    local test_name=$2
    local role=$3
    
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}Testing: ${role}${NC}"
    echo -e "${BLUE}Test: ${test_name}${NC}"
    echo -e "${BLUE}File: ${test_file}${NC}"
    echo ""
    
    local start_time=$(date +%s)
    
    if maestro test "${test_file}" 2>&1 | tee "${OUTPUT_DIR}/test-${role}-${TIMESTAMP}.log"; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${GREEN}✓ ${test_name} PASSED (${duration}s)${NC}"
        ((PASSED++))
        TEST_RESULTS+=("{\"role\":\"${role}\",\"test\":\"${test_name}\",\"status\":\"PASSED\",\"duration\":${duration},\"file\":\"${test_file}\"}")
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${RED}✗ ${test_name} FAILED (${duration}s)${NC}"
        ((FAILED++))
        TEST_RESULTS+=("{\"role\":\"${role}\",\"test\":\"${test_name}\",\"status\":\"FAILED\",\"duration\":${duration},\"file\":\"${test_file}\"}")
    fi
    
    ((TOTAL_TESTS++))
    echo ""
}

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

# Navigate to mobile directory
cd "$(dirname "$0")"

# Define all tests
echo "=========================================="
echo "Running Comprehensive Test Suite"
echo "=========================================="
echo ""

# Role 1: Campus Manager
run_test "maestro/staff-campus-manager-test.yaml" "Campus Manager - Dashboard & Management" "Campus Manager"

# Role 2: Rector
run_test "maestro/staff-rector-test.yaml" "Rector - Dashboard & Approvals" "Rector"
run_test "maestro/rector-bulk-approval-test.yaml" "Rector - Bulk Approval" "Rector"

# Role 3: Warden
run_test "maestro/staff-warden-test.yaml" "Warden - Dashboard & Attendance" "Warden"

# Role 4: Guard
run_test "maestro/staff-guard-test.yaml" "Guard - Dashboard & Gate Operations" "Guard"

# Role 5: HK Supervisor
run_test "maestro/staff-hk-supervisor-test.yaml" "HK Supervisor - Dashboard" "HK Supervisor"
run_test "maestro/supervisor-checklist-test.yaml" "HK Supervisor - Checklist Workflow" "HK Supervisor"
run_test "maestro/supervisor-ticket-workflow-test.yaml" "HK Supervisor - Ticket Workflow" "HK Supervisor"

# Role 6: RM Supervisor
run_test "maestro/staff-rm-supervisor-test.yaml" "RM Supervisor - Dashboard" "RM Supervisor"
run_test "maestro/supervisor-checklist-test.yaml" "RM Supervisor - Checklist Workflow" "RM Supervisor"
run_test "maestro/supervisor-ticket-workflow-test.yaml" "RM Supervisor - Ticket Workflow with Parts Cost" "RM Supervisor"

# Role 7: Laundry Manager (if enabled)
if [ -f "maestro/staff-laundry-manager-test.yaml" ]; then
    run_test "maestro/staff-laundry-manager-test.yaml" "Laundry Manager - Dashboard & Workflow" "Laundry Manager"
fi

# Role 8: Sports Manager
if [ -f "maestro/staff-sports-manager-test.yaml" ]; then
    run_test "maestro/staff-sports-manager-test.yaml" "Sports Manager - Dashboard & Workflow" "Sports Manager"
fi

# Generate JSON report
echo "[" > "${OUTPUT_FILE}"
printf '%s,\n' "${TEST_RESULTS[@]}" | sed '$s/,$//' >> "${OUTPUT_FILE}"
echo "]" >> "${OUTPUT_FILE}"

# Generate Markdown summary
cat > "${SUMMARY_FILE}" << EOF
# Comprehensive Staff App Test Results

**Date**: $(date)
**Total Tests**: ${TOTAL_TESTS}
**Passed**: ${PASSED}
**Failed**: ${FAILED}
**Pass Rate**: $(awk "BEGIN {printf \"%.1f\", ($PASSED/$TOTAL_TESTS)*100}")%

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
            
            if [ "${status}" = "PASSED" ]; then
                echo "- ✅ ${test_name}" >> "${SUMMARY_FILE}"
                ((role_passed++))
            else
                echo "- ❌ ${test_name}" >> "${SUMMARY_FILE}"
                ((role_failed++))
            fi
        fi
    done
    
    if [ $((role_passed + role_failed)) -gt 0 ]; then
        echo "" >> "${SUMMARY_FILE}"
        echo "**Pass Rate**: $(awk "BEGIN {printf \"%.1f\", ($role_passed/($role_passed+$role_failed))*100}")% ($role_passed/$((role_passed + role_failed)))" >> "${SUMMARY_FILE}"
        echo "" >> "${SUMMARY_FILE}"
    fi
done

cat >> "${SUMMARY_FILE}" << EOF
---

## Overall Summary

| Role | Tests | Passed | Failed | Pass Rate |
|------|-------|--------|--------|-----------|
EOF

for role in "Campus Manager" "Rector" "Warden" "Guard" "HK Supervisor" "RM Supervisor" "Laundry Manager" "Sports Manager"; do
    role_total=0
    role_passed=0
    
    for result in "${TEST_RESULTS[@]}"; do
        if echo "${result}" | grep -q "\"role\":\"${role}\""; then
            ((role_total++))
            if echo "${result}" | grep -q '"status":"PASSED"'; then
                ((role_passed++))
            fi
        fi
    done
    
    if [ ${role_total} -gt 0 ]; then
        pass_rate=$(awk "BEGIN {printf \"%.1f\", ($role_passed/$role_total)*100}")
        echo "| ${role} | ${role_total} | ${role_passed} | $((role_total - role_passed)) | ${pass_rate}% |" >> "${SUMMARY_FILE}"
    fi
done

cat >> "${SUMMARY_FILE}" << EOF

---

## Production Readiness Assessment

### ✅ Production Ready (All tests passing)
$(for role in "Campus Manager" "Rector" "Warden" "Guard" "HK Supervisor" "RM Supervisor" "Laundry Manager" "Sports Manager"; do
    role_total=0
    role_passed=0
    for result in "${TEST_RESULTS[@]}"; do
        if echo "${result}" | grep -q "\"role\":\"${role}\""; then
            ((role_total++))
            if echo "${result}" | grep -q '"status":"PASSED"'; then
                ((role_passed++))
            fi
        fi
    done
    if [ ${role_total} -gt 0 ] && [ ${role_passed} -eq ${role_total} ]; then
        echo "- ${role}"
    fi
done)

### ⚠️ Needs Attention (Some tests failing)
$(for role in "Campus Manager" "Rector" "Warden" "Guard" "HK Supervisor" "RM Supervisor" "Laundry Manager" "Sports Manager"; do
    role_total=0
    role_passed=0
    for result in "${TEST_RESULTS[@]}"; do
        if echo "${result}" | grep -q "\"role\":\"${role}\""; then
            ((role_total++))
            if echo "${result}" | grep -q '"status":"PASSED"'; then
                ((role_passed++))
            fi
        fi
    done
    if [ ${role_total} -gt 0 ] && [ ${role_passed} -lt ${role_total} ]; then
        echo "- ${role} ($((role_total - role_passed)) test(s) failing)"
    fi
done)

---

## Detailed Logs

Individual test logs are available in: \`${OUTPUT_DIR}/\`

JSON Report: \`${OUTPUT_FILE}\`

---

**Generated**: $(date)
EOF

# Print summary
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "Total Tests: ${TOTAL_TESTS}"
echo -e "${GREEN}Passed: ${PASSED}${NC}"
echo -e "${RED}Failed: ${FAILED}${NC}"
echo ""
echo "Pass Rate: $(awk "BEGIN {printf \"%.1f\", ($PASSED/$TOTAL_TESTS)*100}")%"
echo ""
echo "Reports generated:"
echo "  - JSON: ${OUTPUT_FILE}"
echo "  - Summary: ${SUMMARY_FILE}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    echo ""
    echo "Review test logs in: ${OUTPUT_DIR}/"
    exit 1
fi

