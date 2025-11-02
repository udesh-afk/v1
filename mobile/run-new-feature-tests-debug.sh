#!/bin/bash

# Debug Mode - Run New Feature Tests with Visual Feedback
# Alternative to Maestro Studio - uses CLI with screenshots and logs

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo "=========================================="
echo "MAP HMS - New Feature Tests (Debug Mode)"
echo "=========================================="
echo ""
echo "This script runs tests with:"
echo "  - Screenshots before/after each test"
echo "  - Verbose output"
echo "  - Device logs"
echo "  - Step-by-step execution"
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
OUTPUT_DIR="test-results/debug-$(date +%Y%m%d_%H%M%S)"
SCREENSHOT_DIR="${OUTPUT_DIR}/screenshots"
LOG_DIR="${OUTPUT_DIR}/logs"
mkdir -p "${SCREENSHOT_DIR}"
mkdir -p "${LOG_DIR}"

echo -e "${CYAN}Output directories:${NC}"
echo "  Screenshots: ${SCREENSHOT_DIR}"
echo "  Logs: ${LOG_DIR}"
echo ""

# Test results
PASSED=0
FAILED=0
TOTAL=4

# Function to take screenshot
take_screenshot() {
    local name=$1
    local timestamp=$(date +%H%M%S_%3N)
    adb shell screencap -p > "${SCREENSHOT_DIR}/${name}-${timestamp}.png"
    echo -e "${CYAN}📸 Screenshot saved: ${name}-${timestamp}.png${NC}"
}

# Function to run a test with debugging
run_test_debug() {
    local test_file=$1
    local test_name=$2
    local test_num=$3
    
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}Test ${test_num}/4: ${test_name}${NC}"
    echo -e "${BLUE}File: ${test_file}${NC}"
    echo ""
    
    # Take screenshot before test
    take_screenshot "before-${test_num}-${test_name// /-}"
    
    # Start logcat in background
    local log_file="${LOG_DIR}/${test_num}-${test_name// /-}.log"
    adb logcat -c  # Clear logcat
    adb logcat > "${log_file}" &
    local logcat_pid=$!
    
    echo -e "${CYAN}📋 Logging to: ${log_file}${NC}"
    echo ""
    
    # Run test with verbose output
    echo -e "${CYAN}Running test...${NC}"
    local test_output="${LOG_DIR}/${test_num}-${test_name// /-}-output.txt"
    
    if maestro test "${test_file}" --format junit --output "${OUTPUT_DIR}" 2>&1 | tee "${test_output}"; then
        # Stop logcat
        kill $logcat_pid 2>/dev/null || true
        
        # Take screenshot after test
        sleep 1
        take_screenshot "after-${test_num}-${test_name// /-}-PASSED"
        
        echo -e "${GREEN}✓ ${test_name} PASSED${NC}"
        ((PASSED++))
        return 0
    else
        # Stop logcat
        kill $logcat_pid 2>/dev/null || true
        
        # Take screenshot after failure
        sleep 1
        take_screenshot "after-${test_num}-${test_name// /-}-FAILED"
        
        echo -e "${RED}✗ ${test_name} FAILED${NC}"
        echo -e "${YELLOW}Check logs: ${test_output}${NC}"
        ((FAILED++))
        return 1
    fi
}

# Interactive mode - ask user before each test
read -p "Run tests interactively? (y/n): " -n 1 -r
echo
INTERACTIVE=$REPLY

# Run new feature tests
echo ""
echo "=========================================="
echo "Starting Tests"
echo "=========================================="
echo ""

if [[ "$INTERACTIVE" =~ ^[Yy]$ ]]; then
    echo -e "${CYAN}Interactive mode enabled - you can watch the device during each test${NC}"
    echo ""
    
    read -p "Press Enter to start Test 1/4: Rector PII Reveal..."
    run_test_debug "maestro/e2e-rector-pii-reveal.yaml" "Rector PII Reveal" "1"
    
    echo ""
    read -p "Press Enter to start Test 2/4: Laundry Manager Requests..."
    run_test_debug "maestro/e2e-laundry-manager-requests.yaml" "Laundry Manager Requests" "2"
    
    echo ""
    read -p "Press Enter to start Test 3/4: Sports Blockouts..."
    run_test_debug "maestro/e2e-sports-blockouts.yaml" "Sports Blockouts" "3"
    
    echo ""
    read -p "Press Enter to start Test 4/4: Sports Monitoring..."
    run_test_debug "maestro/e2e-sports-monitoring.yaml" "Sports Monitoring" "4"
else
    echo -e "${CYAN}Automated mode - watch your device screen${NC}"
    echo ""
    
    run_test_debug "maestro/e2e-rector-pii-reveal.yaml" "Rector PII Reveal" "1"
    echo ""
    run_test_debug "maestro/e2e-laundry-manager-requests.yaml" "Laundry Manager Requests" "2"
    echo ""
    run_test_debug "maestro/e2e-sports-blockouts.yaml" "Sports Blockouts" "3"
    echo ""
    run_test_debug "maestro/e2e-sports-monitoring.yaml" "Sports Monitoring" "4"
fi

# Print summary
echo ""
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "Total Tests: ${TOTAL}"
echo -e "${GREEN}Passed: ${PASSED}${NC}"
echo -e "${RED}Failed: ${FAILED}${NC}"
echo ""
echo -e "${CYAN}Results saved in: ${OUTPUT_DIR}${NC}"
echo "  - Screenshots: ${SCREENSHOT_DIR}"
echo "  - Logs: ${LOG_DIR}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All new feature tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some new feature tests failed${NC}"
    echo ""
    echo "To debug:"
    echo "  1. Check screenshots: ${SCREENSHOT_DIR}"
    echo "  2. Check logs: ${LOG_DIR}"
    echo "  3. Review test output files"
    exit 1
fi

