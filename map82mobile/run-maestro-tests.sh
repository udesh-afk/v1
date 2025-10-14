#!/bin/bash
# MAP HMS Mobile - Maestro E2E Test Runner
# Runs all Maestro flows and generates reports

set -e

echo "🎭 MAP HMS Mobile - Maestro E2E Test Suite"
echo "=========================================="

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
APK_PATH="android/app/build/outputs/apk/debug/app-debug.apk"
MAESTRO_DIR="maestro"
REPORT_DIR="maestro/reports"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Create reports directory
mkdir -p "$REPORT_DIR"

# Check if Maestro is installed
if ! command -v maestro &> /dev/null; then
    echo -e "${RED}❌ Maestro not found. Installing...${NC}"
    curl -fsSL "https://get.maestro.mobile.dev" | bash
    export PATH="$HOME/.maestro/bin:$PATH"
fi

# Check if APK exists
if [ ! -f "$APK_PATH" ]; then
    echo -e "${YELLOW}⚠️  APK not found. Building...${NC}"
    cd android && ./gradlew assembleDebug && cd ..
fi

echo -e "${GREEN}✅ APK found: $APK_PATH${NC}"

# Start Android emulator or use connected device
echo "📱 Checking for Android device..."
if ! adb devices | grep -q "device$"; then
    echo -e "${YELLOW}⚠️  No device found. Please start an emulator or connect a device.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Device found${NC}"

# Test flows
FLOWS=(
    "student-login.yaml:Student Login"
    "student-outpass-create.yaml:Student Out-Pass Creation"
    "staff-login.yaml:Staff Login"
    "guard-gate-entry.yaml:Guard Gate Entry"
    "warden-attendance.yaml:Warden Attendance"
    "rector-outpass-approval.yaml:Rector Approval"
)

PASSED=0
FAILED=0
TOTAL=${#FLOWS[@]}

echo ""
echo "🚀 Running $TOTAL test flows..."
echo ""

for flow_info in "${FLOWS[@]}"; do
    IFS=':' read -r flow_file flow_name <<< "$flow_info"
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "📋 Test: $flow_name"
    echo "📄 Flow: $flow_file"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    if maestro test "$MAESTRO_DIR/$flow_file" \
        --format junit \
        --output "$REPORT_DIR/${flow_file%.yaml}_$TIMESTAMP.xml" 2>&1 | tee "$REPORT_DIR/${flow_file%.yaml}_$TIMESTAMP.log"; then
        echo -e "${GREEN}✅ PASSED: $flow_name${NC}"
        ((PASSED++))
    else
        echo -e "${RED}❌ FAILED: $flow_name${NC}"
        ((FAILED++))
    fi
    echo ""
done

# Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 Test Summary"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Total:  $TOTAL"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""
echo "📁 Reports saved to: $REPORT_DIR"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed. Check reports for details.${NC}"
    exit 1
fi

