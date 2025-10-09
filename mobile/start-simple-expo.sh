#!/bin/bash

echo "🚀 Starting Simple MAP-HMS Demo with Expo Go"
echo "============================================="

# Backup original files
echo "📋 Backing up original files..."
cp package.json package.json.backup
cp App.tsx App.tsx.backup

# Use Expo-compatible files
echo "🔧 Setting up Expo configuration..."
cp package-expo.json package.json
cp App-expo.js App.js

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Start Expo
echo "🚀 Starting Expo development server..."
echo ""
echo "📱 Instructions:"
echo "1. Open Expo Go app on your phone"
echo "2. Scan the QR code that appears below"
echo "3. The app will load on your phone!"
echo ""

expo start
