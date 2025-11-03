#!/bin/bash

# Run New Feature E2E Tests
# Quick script to test only the newly implemented features

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo "=========================================="
echo "MAP HMS - New Feature E2E Tests"
echo "=========================================="
echo ""
echo "Testing newly implemented features:"
echo "  - Rector PII Reveal"
echo "  - Laundry Manager Requests"
echo "  - Sports Blockouts"
echo "  - Sports Monitoring"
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

# Test results
PASSED=0
FAILED=0
TOTAL=4

# Function to run a test
run_test() {
    local test_file=$1
    local test_name=$2
    
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}Testing: ${test_name}${NC}"
    echo -e "${BLUE}File: ${test_file}${NC}"
    echo ""
    
    if maestro test "${test_file}"; then
        echo -e "${GREEN}✓ ${test_name} PASSED${NC}"
        ((PASSED++))
    else
        echo -e "${RED}✗ ${test_name} FAILED${NC}"
        ((FAILED++))
    fi
    echo ""
}

# Run new feature tests
run_test "maestro/e2e-rector-pii-reveal.yaml" "Rector PII Reveal"
run_test "maestro/e2e-laundry-manager-requests.yaml" "Laundry Manager Requests"
run_test "maestro/e2e-sports-blockouts.yaml" "Sports Blockouts"
run_test "maestro/e2e-sports-monitoring.yaml" "Sports Monitoring"

# Print summary
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "Total Tests: ${TOTAL}"
echo -e "${GREEN}Passed: ${PASSED}${NC}"
echo -e "${RED}Failed: ${FAILED}${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All new feature tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some new feature tests failed${NC}"
    exit 1
fi

