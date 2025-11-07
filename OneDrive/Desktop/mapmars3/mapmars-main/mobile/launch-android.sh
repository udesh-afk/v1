#!/bin/bash

echo "🚀 Launching MAP-HMS Student App on Android Emulator"
echo "===================================================="

# Check if Android SDK is available
if ! command -v adb &> /dev/null; then
    echo "❌ Android SDK not found. Please install Android Studio or set up Android SDK"
    echo "📚 Download from: https://developer.android.com/studio"
    exit 1
fi

# Check for available emulators
echo "📱 Checking for available Android emulators..."
emulator -list-avds

# Check for running emulators
echo "📱 Checking for running Android devices..."
adb devices

# Start Expo with Android support
echo "🚀 Starting Expo with Android support..."
echo "This will:"
echo "1. Start the Expo development server"
echo "2. Launch Android emulator (if available)"
echo "3. Install and run the app"
echo ""

# Try to start Expo with Android
if npx expo start --android; then
    echo "✅ App launched successfully on Android!"
else
    echo "⚠️  Android launch failed. Trying alternative methods..."
    
    # Alternative: Start Expo and then manually open Android
    echo "🔄 Starting Expo development server..."
    npx expo start &
    
    echo "📱 Please manually:"
    echo "1. Open Android Studio"
    echo "2. Start an Android emulator"
    echo "3. In the Expo terminal, press 'a' to open Android"
    echo "4. Or scan the QR code with Expo Go on your phone"
fi
