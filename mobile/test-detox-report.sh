#!/bin/bash

# Comprehensive Detox Test Runner for Student and Staff Apps
# Runs tests and generates detailed findings report

echo "════════════════════════════════════════════════════════"
echo "  MAP-HMS Mobile Apps - Detox E2E Testing Suite"
echo "════════════════════════════════════════════════════════"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Create test results directory
RESULTS_DIR="e2e/test-results"
mkdir -p "$RESULTS_DIR"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

echo -e "${BLUE}📱 Step 1: Building Android Debug APK...${NC}"
echo "This may take a few minutes..."
cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug 2>&1 | tee "$RESULTS_DIR/build_$TIMESTAMP.log"
BUILD_STATUS=$?
cd ..

if [ $BUILD_STATUS -ne 0 ]; then
    echo -e "${RED}❌ Build failed! Check $RESULTS_DIR/build_$TIMESTAMP.log for details${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build successful!${NC}"
echo ""

# Test Student App
echo -e "${BLUE}🎓 Step 2: Testing STUDENT App...${NC}"
echo "════════════════════════════════════════════════════════"
APP_VARIANT=student detox test -c android.emu.debug e2e/comprehensive-student-test.e2e.js 2>&1 | tee "$RESULTS_DIR/student_test_$TIMESTAMP.log"
STUDENT_STATUS=$?
echo ""

# Test Staff App
echo -e "${BLUE}👨‍💼 Step 3: Testing STAFF App (All Roles)...${NC}"
echo "════════════════════════════════════════════════════════"
APP_VARIANT=staff detox test -c android.emu.debug e2e/comprehensive-staff-test.e2e.js 2>&1 | tee "$RESULTS_DIR/staff_test_$TIMESTAMP.log"
STAFF_STATUS=$?
echo ""

# Generate Summary Report
echo "════════════════════════════════════════════════════════"
echo "  📊 TEST EXECUTION SUMMARY"
echo "════════════════════════════════════════════════════════"
echo ""

if [ $STUDENT_STATUS -eq 0 ]; then
    echo -e "${GREEN}✅ Student App Tests: PASSED${NC}"
else
    echo -e "${RED}❌ Student App Tests: FAILED${NC}"
fi

if [ $STAFF_STATUS -eq 0 ]; then
    echo -e "${GREEN}✅ Staff App Tests: PASSED${NC}"
else
    echo -e "${RED}❌ Staff App Tests: FAILED${NC}"
fi

echo ""
echo "📁 Detailed logs saved to: $RESULTS_DIR/"
echo "   - Build log: build_$TIMESTAMP.log"
echo "   - Student test: student_test_$TIMESTAMP.log"
echo "   - Staff test: staff_test_$TIMESTAMP.log"
echo ""

# Create markdown report
REPORT_FILE="$RESULTS_DIR/DETOX_FINDINGS_$TIMESTAMP.md"
echo "# MAP-HMS Mobile Apps - Detox E2E Test Findings" > "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "**Test Date:** $(date)" >> "$REPORT_FILE"
echo "**Platform:** Android Emulator" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "## Summary" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

if [ $STUDENT_STATUS -eq 0 ]; then
    echo "- ✅ **Student App**: Tests Passed" >> "$REPORT_FILE"
else
    echo "- ❌ **Student App**: Tests Failed" >> "$REPORT_FILE"
fi

if [ $STAFF_STATUS -eq 0 ]; then
    echo "- ✅ **Staff App**: Tests Passed" >> "$REPORT_FILE"
else
    echo "- ❌ **Staff App**: Tests Failed" >> "$REPORT_FILE"
fi

echo "" >> "$REPORT_FILE"
echo "## Student App Findings" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "See detailed log: \`student_test_$TIMESTAMP.log\`" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "## Staff App Findings" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "See detailed log: \`staff_test_$TIMESTAMP.log\`" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

echo -e "${GREEN}📝 Markdown report generated: $REPORT_FILE${NC}"
echo ""
echo "════════════════════════════════════════════════════════"
echo "  ✅ Test Execution Complete"
echo "════════════════════════════════════════════════════════"

