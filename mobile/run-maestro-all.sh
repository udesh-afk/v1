#!/bin/bash
echo "🧪 Running Maestro Test Suite for MAP-HMS"
echo "========================================="

# Clear app data
adb shell pm clear com.mapmars.hmsstudent com.mapmars.hmsstaff 2>/dev/null || true

echo ""
echo "📱 Testing Student App..."
maestro test maestro/student-app-smoke-test.yaml

echo ""
echo "📱 Testing Staff App..."
maestro test maestro/staff-app-smoke-test.yaml

echo ""
echo "✅ Test Suite Complete!"
