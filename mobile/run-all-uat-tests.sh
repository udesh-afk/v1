#!/bin/bash

# Run All UAT Tests Script
# Executes all critical UAT tests for Staff App on Android device

set -e

echo "=========================================="
echo "MAP HMS - UAT Test Suite"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test results
PASSED=0
FAILED=0

# Function to run a test
run_test() {
    local test_file=$1
    local test_name=$2
    
    echo -e "${YELLOW}Running: ${test_name}${NC}"
    echo "File: ${test_file}"
    
    if maestro test "${test_file}"; then
        echo -e "${GREEN}✓ ${test_name} PASSED${NC}"
        ((PASSED++))
    else
        echo -e "${RED}✗ ${test_name} FAILED${NC}"
        ((FAILED++))
    fi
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

echo "=========================================="
echo "Phase 1: Supervisor Checklist Tests"
echo "=========================================="
run_test "maestro/supervisor-checklist-test.yaml" "Supervisor Checklist Flow"

echo "=========================================="
echo "Phase 2: Rector Bulk Approval Tests"
echo "=========================================="
run_test "maestro/rector-bulk-approval-test.yaml" "Rector Bulk Approval"

echo "=========================================="
echo "Phase 3: Ticket Workflow Tests"
echo "=========================================="
run_test "maestro/supervisor-ticket-workflow-test.yaml" "Supervisor Ticket Workflow"

echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "Total Tests: $((PASSED + FAILED))"
echo -e "${GREEN}Passed: ${PASSED}${NC}"
echo -e "${RED}Failed: ${FAILED}${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All UAT tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some UAT tests failed${NC}"
    exit 1
fi

