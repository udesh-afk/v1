#!/bin/bash

echo "🚀 Starting MAP-HMS Student App with Expo Go"
echo "============================================="

# Check if Expo CLI is installed
if ! command -v expo &> /dev/null; then
    echo "📦 Installing Expo CLI..."
    npm install -g @expo/cli
fi

# Install Expo dependencies
echo "📦 Installing Expo dependencies..."
npm install expo
npm install expo-camera
npm install expo-image-picker
npm install expo-notifications
npm install expo-constants

# Create assets directory if it doesn't exist
mkdir -p assets

# Create a simple icon if it doesn't exist
if [ ! -f "assets/icon.png" ]; then
    echo "📱 Creating app icon..."
    # Create a simple 1024x1024 icon (you can replace this with a real icon later)
    convert -size 1024x1024 xc:"#1E56D9" -fill white -pointsize 200 -gravity center -annotate +0+0 "MAP\nHMS" assets/icon.png 2>/dev/null || echo "⚠️  ImageMagick not found, using default icon"
fi

# Start Expo development server
echo "🚀 Starting Expo development server..."
echo "📱 Open Expo Go on your phone and scan the QR code that appears!"
echo ""

expo start
