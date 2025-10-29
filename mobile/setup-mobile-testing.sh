#!/bin/bash

# MAP-HMS Mobile App Testing Setup Script
# This script helps colleagues quickly set up the mobile apps for testing

echo "🚀 MAP-HMS Mobile App Testing Setup"
echo "===================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the mobile directory"
    echo "   cd mobile && ./setup-mobile-testing.sh"
    exit 1
fi

# Check Node.js version
echo "📋 Checking prerequisites..."
node_version=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$node_version" -lt 18 ]; then
    echo "❌ Error: Node.js 18+ required. Current version: $(node -v)"
    echo "   Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js version: $(node -v)"

# Check if Android SDK is available
if command -v adb &> /dev/null; then
    echo "✅ Android SDK found"
else
    echo "⚠️  Android SDK not found. Please install Android Studio"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Error: Failed to install dependencies"
    exit 1
fi
echo "✅ Dependencies installed successfully"

# Copy environment file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "📝 Creating environment file..."
    cp .env.example .env
    echo "✅ Environment file created"
else
    echo "✅ Environment file already exists"
fi

# Check if iOS setup is needed (Mac only)
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 macOS detected - setting up iOS..."
    if [ -d "ios" ]; then
        cd ios
        pod install
        cd ..
        echo "✅ iOS dependencies installed"
    else
        echo "⚠️  iOS directory not found - iOS setup skipped"
    fi
fi

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "📱 To run the apps:"
echo ""
echo "Student App (Android):"
echo "  npx react-native run-android --variant=studentDebug"
echo ""
echo "Staff App (Android):"
echo "  npx react-native run-android --variant=staffDebug"
echo ""

if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "Student App (iOS):"
    echo "  npx react-native run-ios --scheme=StudentApp"
    echo ""
    echo "Staff App (iOS):"
    echo "  npx react-native run-ios --scheme=StaffApp"
    echo ""
fi

echo "🧪 Test Users:"
echo "  Student: +91 98765 43210 (OTP: 123456)"
echo "  Guard: +91 98765 43211 (OTP: 123456)"
echo "  Warden: +91 98765 43212 (OTP: 123456)"
echo "  HK Supervisor: +91 98765 43213 (OTP: 123456)"
echo "  RM Supervisor: +91 98765 43214 (OTP: 123456)"
echo "  Campus Manager: +91 98765 43215 (OTP: 123456)"
echo "  Rector: +91 98765 43216 (OTP: 123456)"
echo ""
echo "📖 For detailed testing guide, see: MOBILE_APP_TESTING_GUIDE.md"
echo ""
echo "Happy Testing! 🎉"
