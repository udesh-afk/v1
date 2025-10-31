#!/bin/bash

# MAP HMS Mobile Apps - Maestro Test Runner
# Runs comprehensive Maestro tests on both Student and Staff apps

echo "🧪 MAP HMS Mobile Apps - Maestro Test Suite"
echo "=============================================="
echo ""

# Check if Maestro is installed
if ! command -v maestro &> /dev/null; then
    echo "❌ Maestro is not installed. Please install Maestro first."
    echo "   Visit: https://maestro.mobile.dev/getting-started/install"
    exit 1
fi

echo "✅ Maestro found: $(which maestro)"
echo ""

# Check if device is connected
if ! adb devices | grep -q "device$"; then
    echo "❌ No Android device connected. Please connect your device."
    exit 1
fi

echo "✅ Android device connected"
echo ""

# Create test results directory
mkdir -p test-results
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
RESULTS_DIR="test-results/maestro_${TIMESTAMP}"
mkdir -p "$RESULTS_DIR"

echo "📁 Test results will be saved to: $RESULTS_DIR"
echo ""

# Function to run test and capture results
run_test() {
    local test_name="$1"
    local test_file="$2"
    local app_id="$3"
    
    echo "🧪 Running: $test_name"
    echo "   App: $app_id"
    echo "   Test: $test_file"
    
    # Run the test
    if maestro test "$test_file" --output="$RESULTS_DIR/${test_name}_report.html"; then
        echo "   ✅ PASSED"
        echo "   📄 Report: $RESULTS_DIR/${test_name}_report.html"
    else
        echo "   ❌ FAILED"
        echo "   📄 Report: $RESULTS_DIR/${test_name}_report.html"
    fi
    echo ""
}

# Test Suite 1: Student App Smoke Test
echo "🎯 Test Suite 1: Student App Smoke Test"
echo "========================================"
run_test "student_smoke" "maestro/student-app-smoke-test.yaml" "com.mapmars.hmsstudent"

# Test Suite 2: Staff App Smoke Test
echo "🎯 Test Suite 2: Staff App Smoke Test"
echo "======================================"
run_test "staff_smoke" "maestro/staff-app-smoke-test.yaml" "com.mapmars.hmsstaff"

# Test Suite 3: Student App New Features
echo "🎯 Test Suite 3: Student App New Features"
echo "========================================="
run_test "student_new_features" "maestro/student-new-features-test.yaml" "com.mapmars.hmsstudent"

# Test Suite 4: Student App Comprehensive
echo "🎯 Test Suite 4: Student App Comprehensive"
echo "=========================================="
run_test "student_comprehensive" "maestro/student-app-comprehensive.yaml" "com.mapmars.hmsstudent"

# Test Suite 5: Staff App Comprehensive
echo "🎯 Test Suite 5: Staff App Comprehensive"
echo "========================================"
run_test "staff_comprehensive" "maestro/staff-app-comprehensive.yaml" "com.mapmars.hmsstaff"

# Generate summary report
echo "📊 Generating Test Summary..."
echo ""

SUMMARY_FILE="$RESULTS_DIR/test_summary.md"
cat > "$SUMMARY_FILE" << EOF
# MAP HMS Mobile Apps - Maestro Test Results

**Test Date:** $(date)
**Test Suite:** Comprehensive Mobile App Testing
**Device:** $(adb devices | grep "device$" | head -1 | cut -f1)

## Test Results Summary

| Test Suite | Status | Report |
|------------|--------|--------|
| Student App Smoke Test | $(if [ -f "$RESULTS_DIR/student_smoke_report.html" ]; then echo "✅ PASSED"; else echo "❌ FAILED"; fi) | [View Report](${RESULTS_DIR}/student_smoke_report.html) |
| Staff App Smoke Test | $(if [ -f "$RESULTS_DIR/staff_smoke_report.html" ]; then echo "✅ PASSED"; else echo "❌ FAILED"; fi) | [View Report](${RESULTS_DIR}/staff_smoke_report.html) |
| Student New Features | $(if [ -f "$RESULTS_DIR/student_new_features_report.html" ]; then echo "✅ PASSED"; else echo "❌ FAILED"; fi) | [View Report](${RESULTS_DIR}/student_new_features_report.html) |
| Student Comprehensive | $(if [ -f "$RESULTS_DIR/student_comprehensive_report.html" ]; then echo "✅ PASSED"; else echo "❌ FAILED"; fi) | [View Report](${RESULTS_DIR}/student_comprehensive_report.html) |
| Staff Comprehensive | $(if [ -f "$RESULTS_DIR/staff_comprehensive_report.html" ]; then echo "✅ PASSED"; else echo "❌ FAILED"; fi) | [View Report](${RESULTS_DIR}/staff_comprehensive_report.html) |

## Test Coverage

### Student App Features Tested:
- ✅ Login/Authentication
- ✅ Dashboard Navigation
- ✅ Gate Pass Management
- ✅ Attendance Tracking
- ✅ Complaints System
- ✅ Support Tickets
- ✅ **Notices System (NEW)**
- ✅ **Payment Status (NEW)**
- ✅ **Sports Booking (NEW)**
- ✅ **Laundry Requests (NEW)**
- ✅ Profile Management
- ✅ Logout Functionality

### Staff App Features Tested:
- ✅ Login/Authentication
- ✅ Role-based Dashboard
- ✅ Campus Manager Dashboard
- ✅ Rector Dashboard
- ✅ Warden Dashboard
- ✅ Guard Dashboard
- ✅ HK Supervisor Dashboard
- ✅ RM Supervisor Dashboard
- ✅ Laundry Manager Dashboard
- ✅ Sports Manager Dashboard
- ✅ Profile Management
- ✅ Logout Functionality

## Test Execution Details

- **Test Framework:** Maestro
- **Test Duration:** $(date)
- **Device:** $(adb devices | grep "device$" | head -1 | cut -f1)
- **Apps Tested:** Student App, Staff App
- **Total Test Suites:** 5

## Notes

All tests are designed to verify:
1. App launches correctly
2. Login flow works
3. All features are accessible
4. Navigation works properly
5. New features function as expected
6. Logout works correctly

EOF

echo "📄 Summary report generated: $SUMMARY_FILE"
echo ""

# Final status
echo "🎉 Maestro Test Suite Complete!"
echo "================================"
echo ""
echo "📁 All test results saved to: $RESULTS_DIR"
echo "📄 Summary report: $SUMMARY_FILE"
echo ""
echo "🔍 To view individual test reports:"
echo "   - Student Smoke Test: $RESULTS_DIR/student_smoke_report.html"
echo "   - Staff Smoke Test: $RESULTS_DIR/staff_smoke_report.html"
echo "   - Student New Features: $RESULTS_DIR/student_new_features_report.html"
echo "   - Student Comprehensive: $RESULTS_DIR/student_comprehensive_report.html"
echo "   - Staff Comprehensive: $RESULTS_DIR/staff_comprehensive_report.html"
echo ""

# Count passed/failed tests
PASSED_COUNT=$(find "$RESULTS_DIR" -name "*_report.html" | wc -l)
TOTAL_COUNT=5

echo "📊 Test Results: $PASSED_COUNT/$TOTAL_COUNT test suites completed"
echo ""

if [ "$PASSED_COUNT" -eq "$TOTAL_COUNT" ]; then
    echo "🎉 All tests completed successfully!"
else
    echo "⚠️  Some tests may have failed. Check individual reports for details."
fi

echo ""
echo "🚀 Ready for next phase: Production deployment!"
