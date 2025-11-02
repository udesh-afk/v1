#!/bin/bash

# Run Single Test File with Full Debugging
# Usage: ./run-single-test.sh <test-file.yaml>

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

if [ -z "$1" ]; then
    echo -e "${RED}Usage: $0 <test-file.yaml>${NC}"
    echo ""
    echo "Available test files:"
    echo "  - maestro/e2e-rector-pii-reveal.yaml"
    echo "  - maestro/e2e-laundry-manager-requests.yaml"
    echo "  - maestro/e2e-sports-blockouts.yaml"
    echo "  - maestro/e2e-sports-monitoring.yaml"
    exit 1
fi

TEST_FILE=$1

if [ ! -f "$TEST_FILE" ]; then
    echo -e "${RED}Error: Test file not found: ${TEST_FILE}${NC}"
    exit 1
fi

# Navigate to mobile directory
cd "$(dirname "$0")"

# Check if maestro is installed
if ! command -v maestro &> /dev/null; then
    echo -e "${RED}Error: Maestro is not installed${NC}"
    exit 1
fi

# Check if device is connected
if ! adb devices | grep -q "device$"; then
    echo -e "${RED}Error: No Android device connected${NC}"
    exit 1
fi

echo "=========================================="
echo "Running Single Test: $(basename $TEST_FILE)"
echo "=========================================="
echo ""
echo -e "${CYAN}Test file: ${TEST_FILE}${NC}"
echo ""

# Create output directories
OUTPUT_DIR="test-results/single-$(basename $TEST_FILE .yaml)-$(date +%Y%m%d_%H%M%S)"
SCREENSHOT_DIR="${OUTPUT_DIR}/screenshots"
mkdir -p "${SCREENSHOT_DIR}"

echo -e "${CYAN}Output directory: ${OUTPUT_DIR}${NC}"
echo ""

# Function to take screenshot
take_screenshot() {
    local name=$1
    local timestamp=$(date +%H%M%S_%3N)
    adb shell screencap -p > "${SCREENSHOT_DIR}/${name}-${timestamp}.png"
    echo -e "${CYAN}📸 Screenshot: ${name}${NC}"
}

# Take initial screenshot
take_screenshot "initial-state"

# Clear logcat
echo "Clearing device logs..."
adb logcat -c

# Start logcat in background
LOG_FILE="${OUTPUT_DIR}/device.log"
echo "Starting logcat (saving to ${LOG_FILE})..."
adb logcat > "${LOG_FILE}" &
LOGCAT_PID=$!

# Function to cleanup
cleanup() {
    kill $LOGCAT_PID 2>/dev/null || true
    take_screenshot "final-state"
}

trap cleanup EXIT

echo ""
echo -e "${YELLOW}Watch your device screen...${NC}"
echo -e "${CYAN}Press Ctrl+C to stop early${NC}"
echo ""
echo "Running test..."
echo ""

# Run test with detailed output
if maestro test "${TEST_FILE}" --format junit --output "${OUTPUT_DIR}"; then
    echo ""
    echo -e "${GREEN}✓ Test PASSED${NC}"
    RESULT=0
else
    echo ""
    echo -e "${RED}✗ Test FAILED${NC}"
    RESULT=1
fi

# Stop logcat
kill $LOGCAT_PID 2>/dev/null || true

echo ""
echo "=========================================="
echo "Results"
echo "=========================================="
echo -e "Screenshots: ${SCREENSHOT_DIR}"
echo -e "Device logs: ${LOG_FILE}"
echo -e "Test output: ${OUTPUT_DIR}"
echo ""

if [ $RESULT -eq 0 ]; then
    echo -e "${GREEN}Test completed successfully!${NC}"
else
    echo -e "${RED}Test failed - check logs and screenshots${NC}"
    echo ""
    echo "To debug:"
    echo "  1. View screenshots: open ${SCREENSHOT_DIR}"
    echo "  2. Check device logs: tail -f ${LOG_FILE}"
    echo "  3. Review Maestro output in: ${OUTPUT_DIR}"
fi

exit $RESULT

