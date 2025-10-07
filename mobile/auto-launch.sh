#!/bin/bash

echo "🚀 Auto-launching MAP-HMS Student App on Android"
echo "================================================"

# Set Android SDK path
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Kill any existing Expo processes
echo "🧹 Cleaning up existing processes..."
pkill -f "expo start" 2>/dev/null || true
pkill -f "metro" 2>/dev/null || true

# Start Expo on a fresh port
echo "🚀 Starting Expo development server..."
npx expo start --port 8088 --clear &
EXPO_PID=$!

# Wait for Expo to start
sleep 5

# Try to launch Android
echo "📱 Attempting to launch Android..."
if npx expo start --android --port 8088; then
    echo "✅ Android launch successful!"
else
    echo "⚠️  Android launch failed. Trying alternative..."
    
    # Alternative: Use adb to install and run
    echo "🔄 Trying ADB approach..."
    if command -v adb &> /dev/null; then
        echo "📱 ADB found. Checking devices..."
        adb devices
        
        # Try to install Expo Go if not present
        echo "📦 Installing Expo Go..."
        adb install -r ~/.expo/android-app-debug.apk 2>/dev/null || echo "Expo Go APK not found"
        
        # Open the app
        echo "🚀 Opening Expo Go..."
        adb shell am start -n host.exp.exponent/.experience.HomeActivity
    else
        echo "❌ ADB not found. Please install Android SDK"
    fi
fi

echo "🎉 Setup complete! The app should be running on Android."
