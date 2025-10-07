#!/bin/bash

# MAP-HMS Mobile - Android Testing Script
# This script helps you run the student app on your Android device

echo "🚀 MAP-HMS Mobile - Android Testing Setup"
echo "=========================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the mobile directory"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check ADB connection
echo "📱 Checking Android device connection..."
DEVICES=$(adb devices | grep -v "List of devices" | grep -v "daemon" | wc -l)

if [ $DEVICES -eq 0 ]; then
    echo "❌ No Android devices found!"
    echo ""
    echo "Please:"
    echo "1. Connect your Android phone via USB"
    echo "2. Enable Developer Options:"
    echo "   Settings → About Phone → Tap 'Build Number' 7 times"
    echo "3. Enable USB Debugging:"
    echo "   Settings → Developer Options → USB Debugging"
    echo "4. Allow USB debugging when prompted on your phone"
    echo ""
    echo "Then run this script again."
    exit 1
else
    echo "✅ Android device(s) found!"
    adb devices
fi

# Check if Metro is running
echo "🔍 Checking Metro bundler..."
if ! pgrep -f "react-native start" > /dev/null; then
    echo "🚀 Starting Metro bundler..."
    # Start Metro in background
    npm start &
    METRO_PID=$!
    echo "Metro started with PID: $METRO_PID"
    sleep 5
else
    echo "✅ Metro bundler is already running"
fi

# Build and install the app
echo "🔨 Building and installing app on your device..."
echo "This may take a few minutes on first run..."

# Run the Android build
npm run android

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Your Android phone should now have the MAP-HMS Student App installed."
echo ""
echo "📱 Test these features:"
echo "1. Login with student credentials"
echo "2. Create an out-pass request"
echo "3. Test payment functionality"
echo "4. Try QR code scanning"
echo "5. Test offline functionality"
echo ""
echo "📊 To view logs: adb logcat | grep 'ReactNative'"
echo "🔄 To rebuild: npm run android"
echo "🛑 To stop Metro: kill $METRO_PID (if started by this script)"



