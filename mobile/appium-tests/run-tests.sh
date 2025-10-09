#!/bin/bash

echo "🚀 MAP-HMS Student App - Appium Test Suite"
echo "==========================================="

# Set up environment
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Check if Appium is installed
if ! command -v appium &> /dev/null; then
    echo "📦 Installing Appium..."
    npm install -g appium
    npm install -g appium-doctor
fi

# Check Android setup
echo "🔍 Checking Android setup..."
appium-doctor --android

# Start Appium server
echo "🚀 Starting Appium server..."
appium --port 4723 &
APPIUM_PID=$!

# Wait for Appium to start
sleep 5

# Check if Android emulator is running
echo "📱 Checking for Android devices..."
adb devices

# If no devices, try to start emulator
if ! adb devices | grep -q "device$"; then
    echo "📱 Starting Android emulator..."
    emulator -avd Pixel_4_API_30 &
    sleep 30
fi

# Install dependencies
echo "📦 Installing test dependencies..."
npm install

# Run tests
echo "🧪 Running Appium tests..."

# Smoke tests
echo "🔥 Running smoke tests..."
npm run test:smoke

# Regression tests
echo "🔄 Running regression tests..."
npm run test:regression

# Cleanup
echo "🧹 Cleaning up..."
kill $APPIUM_PID 2>/dev/null || true

echo "✅ All tests completed!"
