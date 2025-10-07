#!/bin/bash

echo "🚀 Installing MAP-HMS Student App on Android Device"
echo "=================================================="

# Check if device is connected
echo "📱 Checking for connected Android devices..."
adb devices

# Check if device is connected
if ! adb devices | grep -q "device$"; then
    echo "❌ No Android device found. Please:"
    echo "   1. Connect your Android phone via USB"
    echo "   2. Enable Developer Options"
    echo "   3. Enable USB Debugging"
    echo "   4. Run this script again"
    exit 1
fi

echo "✅ Android device detected!"

# Clean previous builds
echo "🧹 Cleaning previous builds..."
cd android
./gradlew clean
cd ..

# Try to build and install
echo "🔨 Building and installing the app..."
echo "This may take a few minutes on first run..."

# Method 1: Try React Native CLI
echo "📦 Attempting to build with React Native CLI..."
if npx react-native run-android; then
    echo "✅ App installed successfully!"
    echo "🎉 You can now find 'MAP-HMS Mobile' on your Android device"
    exit 0
fi

echo "⚠️  React Native CLI build failed. Trying alternative method..."

# Method 2: Try direct Gradle build
echo "🔨 Attempting direct Gradle build..."
cd android
if ./gradlew assembleDebug; then
    echo "📱 Installing APK..."
    adb install -r app/build/outputs/apk/debug/app-debug.apk
    echo "✅ App installed successfully!"
    echo "🎉 You can now find 'MAP-HMS Mobile' on your Android device"
    exit 0
fi

echo "❌ Build failed. Please try the following:"
echo ""
echo "🔧 Manual Installation Steps:"
echo "1. Open Android Studio"
echo "2. Open the project: $(pwd)/android"
echo "3. Wait for Gradle sync to complete"
echo "4. Click 'Run' button or press Shift+F10"
echo "5. Select your connected device"
echo ""
echo "📚 Alternative: Use the pre-built APK if available"
echo "   Look for app-debug.apk in android/app/build/outputs/apk/debug/"

exit 1
