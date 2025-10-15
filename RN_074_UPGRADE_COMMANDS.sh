#!/bin/bash

echo "════════════════════════════════════════════════════════════════"
echo "  🚀 React Native 0.82 Upgrade & E2E Testing (Latest Stable)"
echo "════════════════════════════════════════════════════════════════"
echo ""

# Set Java 17
export JAVA_HOME=$(/usr/libexec/java_home -v17)
echo "✅ Java version: $(java -version 2>&1 | head -1)"
echo ""

# Navigate to mobile directory
cd /Users/paragmasteh/Downloads/MAP/mobile

echo "🧹 Step 1: Clean all build artifacts..."
rm -rf node_modules android/.gradle android/build android/app/build .gradle
npm cache clean --force
echo "✅ Cleanup complete"
echo ""

echo "📦 Step 2: Installing React Native 0.82.0 and dependencies..."
npm install --legacy-peer-deps
echo "✅ Dependencies installed"
echo ""

echo "🔍 Step 3: Verify React Native version..."
cat package.json | grep "\"react-native\":"
echo ""

echo "🔨 Step 4: Building Android debug APK..."
npx react-native run-android --no-packager
BUILD_STATUS=$?
echo ""

if [ $BUILD_STATUS -eq 0 ]; then
    echo "✅ BUILD SUCCESSFUL!"
    echo ""
    echo "🧪 Step 5: Running comprehensive E2E tests..."
    echo "════════════════════════════════════════════════════════════════"
    ./test-detox-report.sh
    echo ""
    echo "✅ TESTING COMPLETE!"
    echo ""
    echo "📊 Results available in:"
    echo "   - e2e/test-results/"
    echo "   - e2e/screenshots/"
    echo ""
else
    echo "❌ BUILD FAILED"
    echo ""
    echo "⚠️  Please check error messages above"
    echo ""
    echo "📋 Troubleshooting options:"
    echo "   1. Run with verbose: npx react-native run-android --verbose"
    echo "   2. Check React Native doctor: npx react-native doctor"
    echo "   3. Clean Gradle: cd android && ./gradlew clean"
    echo ""
fi

echo "════════════════════════════════════════════════════════════════"

