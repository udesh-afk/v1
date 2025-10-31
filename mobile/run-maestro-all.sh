#!/bin/bash
echo "🧪 Running Complete Maestro Test Suite for MAP-HMS"
echo "=================================================="

# Clear app data
adb shell pm clear com.mapmars.hmsstudent com.mapmars.hmsstaff 2>/dev/null || true

echo ""
echo "📱 Testing Student App - Smoke Test..."
maestro test maestro/student-app-smoke-test.yaml

echo ""
echo "📱 Testing Student App - Comprehensive Test..."
maestro test maestro/student-app-comprehensive.yaml

echo ""
echo "📱 Testing Staff App - Smoke Test (Campus Manager)..."
maestro test maestro/staff-app-smoke-test.yaml

echo ""
echo "📱 Testing All 8 Staff Roles..."
echo "Running individual role tests..."

# Run all role-specific tests
maestro test maestro/staff-campus-manager-test.yaml &
maestro test maestro/staff-rector-test.yaml &
maestro test maestro/staff-warden-test.yaml &
maestro test maestro/staff-guard-test.yaml &
maestro test maestro/staff-hk-supervisor-test.yaml &
maestro test maestro/staff-rm-supervisor-test.yaml &
maestro test maestro/staff-laundry-manager-test.yaml &
maestro test maestro/staff-sports-manager-test.yaml &

# Wait for all tests to complete
wait

echo ""
echo "📱 Testing Staff App - Comprehensive Test..."
maestro test maestro/staff-app-comprehensive.yaml

echo ""
echo "✅ Complete Test Suite Finished!"
