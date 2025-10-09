#!/bin/bash

echo "🚀 Converting MAP-HMS to Expo Go (Easiest Method)"
echo "================================================="

# Create a new Expo project
echo "📦 Creating new Expo project..."
npx create-expo-app@latest map-hms-expo --template blank-typescript

# Copy our source code
echo "📋 Copying source code..."
cp -r src map-hms-expo/
cp -r __tests__ map-hms-expo/
cp package.json map-hms-expo/package.json.backup
cp app.json map-hms-expo/app.json.backup

# Update package.json for Expo
echo "🔧 Updating package.json for Expo..."
cd map-hms-expo

# Install Expo-compatible versions of our dependencies
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install @react-native-async-storage/async-storage
npm install @react-native-community/netinfo
npm install @react-native-firebase/messaging
npm install react-native-keychain
npm install react-native-razorpay
npm install react-native-qrcode-scanner
npm install react-native-image-picker
npm install react-native-permissions
npm install zustand
npm install @tanstack/react-query

# Create app.json for Expo
cat > app.json << EOF
{
  "expo": {
    "name": "MAP-HMS Mobile",
    "slug": "map-hms-mobile",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFFFFF"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-camera",
      "expo-image-picker",
      "expo-notifications"
    ]
  }
}
EOF

echo "✅ Expo project created successfully!"
echo ""
echo "📱 Next Steps:"
echo "1. Install 'Expo Go' app on your Android phone from Google Play Store"
echo "2. Run: cd map-hms-expo && npx expo start"
echo "3. Scan the QR code with Expo Go app"
echo "4. The app will load on your phone!"
echo ""
echo "🎉 This is the easiest way to test the app without Android Studio!"
