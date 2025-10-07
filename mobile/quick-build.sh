#!/bin/bash

echo "🚀 Quick Build Script for MAP-HMS Student App"
echo "============================================="

# Check if device is connected
echo "📱 Checking for connected Android devices..."
if command -v adb &> /dev/null; then
    adb devices
else
    echo "❌ ADB not found. Please install Android SDK or use Android Studio"
    exit 1
fi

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

# Try to build using React Native CLI
echo "🔨 Attempting to build with React Native CLI..."
echo "This may take a few minutes on first run..."

# Set environment variables for better compatibility
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Try to run the app
if npx react-native run-android; then
    echo "✅ App installed successfully!"
    echo "🎉 You can now find 'MAP-HMS Mobile' on your Android device"
    exit 0
else
    echo "⚠️  React Native CLI build failed."
    echo ""
    echo "🔧 Alternative Solutions:"
    echo ""
    echo "1. 📱 Use Expo Go (Recommended for beginners):"
    echo "   - Install 'Expo Go' from Google Play Store"
    echo "   - I can convert this project to use Expo"
    echo ""
    echo "2. 🏗️ Use EAS Build (Cloud build):"
    echo "   - Builds the app in the cloud"
    echo "   - Downloads APK to your phone"
    echo ""
    echo "3. 💻 Use Android Studio (If you want to learn):"
    echo "   - Download from: https://developer.android.com/studio"
    echo "   - Open project: $(pwd)/android"
    echo "   - Click Run button"
    echo ""
    echo "4. 📦 Use pre-built APK (If available):"
    echo "   - Look for app-debug.apk in android/app/build/outputs/apk/debug/"
    echo ""
    echo "Which option would you prefer?"
    exit 1
fi
