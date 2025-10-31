# Native Configuration Guide
## iOS & Android Setup for QR Camera Permissions

**Date**: October 22, 2025  
**Purpose**: Complete native configuration for react-native-vision-camera and QR features

---

## iOS Configuration

### 1. Update `ios/Podfile`

Add camera permissions pod. Open `mobile/ios/Podfile` and add:

```ruby
require_relative '../node_modules/react-native/scripts/react_native_pods'
require_relative '../node_modules/@react-native-community/cli-platform-ios/native_modules'

platform :ios, min_ios_version_supported
prepare_react_native_project!

linkage = ENV['USE_FRAMEWORKS']
if linkage != nil
  Pod::UI.puts "Configuring Pod with #{linkage}ally linked Frameworks".green
  use_frameworks! :linkage => linkage.to_sym
end

target 'rn082template' do
  config = use_native_modules!

  use_react_native!(
    :path => config[:reactNativePath],
    :hermes_enabled => flags[:hermes_enabled],
    :fabric_enabled => flags[:fabric_enabled],
    :app_clip_enabled => false
  )

  # ✅ ADD THIS: Camera permissions
  permissions_path = '../node_modules/react-native-permissions/ios'
  pod 'Permission-Camera', :path => "#{permissions_path}/Camera"

  target 'rn082templateTests' do
    inherit! :complete
  end

  post_install do |installer|
    react_native_post_install(
      installer,
      config[:reactNativePath],
      :mac_catalyst_enabled => false
    )
  end
end
```

### 2. Update `ios/Info.plist`

Add camera usage description. Open `mobile/ios/rn082template/Info.plist` and add:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <!-- ... existing keys ... -->
    
    <!-- ✅ ADD THIS: Camera Permission -->
    <key>NSCameraUsageDescription</key>
    <string>We need camera access to scan student QR codes at the security gate</string>
    
    <!-- Optional: Photo library (if needed for saving QR codes) -->
    <key>NSPhotoLibraryUsageDescription</key>
    <string>Save QR code images to your photo library</string>
    
    <!-- Optional: Photo library add-only (iOS 11+) -->
    <key>NSPhotoLibraryAddUsageDescription</key>
    <string>Save QR code images to your photo library</string>
</dict>
</plist>
```

### 3. Install Pods

```bash
cd /Users/paragmasteh/Downloads/MAP/mobile/ios
pod install
cd ..
```

### 4. Build & Run (iOS)

```bash
# Clean build (if issues occur)
cd ios
rm -rf Pods
rm -rf Podfile.lock
rm -rf ~/Library/Developer/Xcode/DerivedData
pod install
cd ..

# Run on iOS Simulator
npx react-native run-ios

# Run on specific device
npx react-native run-ios --device "iPhone 14 Pro"
```

### 5. Troubleshooting (iOS)

**Problem**: `Permission-Camera module not found`
- **Solution**: Ensure `react-native-permissions` is installed: `npm install react-native-permissions`

**Problem**: Build fails with "No such module 'VisionCamera'"
- **Solution**: Clean and reinstall pods:
  ```bash
  cd ios
  rm -rf Pods Podfile.lock
  pod install
  cd ..
  ```

**Problem**: Camera permission not requested
- **Solution**: Verify `Info.plist` has `NSCameraUsageDescription` key
- **Solution**: Uninstall app from simulator/device and reinstall

**Problem**: Black screen when opening camera
- **Solution**: Check if camera is already in use by another app
- **Solution**: Grant camera permission in Settings → Privacy → Camera → [Your App]

---

## Android Configuration

### 1. Update `android/app/src/main/AndroidManifest.xml`

Add camera permissions. Open the file and add:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- ✅ ADD THESE: Camera & Storage Permissions -->
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.INTERNET" />
    
    <!-- Optional features (not required, improves compatibility) -->
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />
    <uses-feature android:name="android.hardware.camera.flash" android:required="false" />

    <application
      android:name=".MainApplication"
      android:label="@string/app_name"
      android:icon="@mipmap/ic_launcher"
      android:roundIcon="@mipmap/ic_launcher_round"
      android:allowBackup="false"
      android:theme="@style/AppTheme">
      <!-- ... rest of application ... -->
    </application>

</manifest>
```

### 2. Update `android/build.gradle`

Add vision-camera maven repository. Open `mobile/android/build.gradle`:

```gradle
allprojects {
    repositories {
        maven {
            // All of React Native (JS, Obj-C sources, Android binaries) is installed from npm
            url("$rootDir/../node_modules/react-native/android")
        }
        maven {
            // Android JSC is installed from npm
            url("$rootDir/../node_modules/jsc-android/dist")
        }
        
        // ✅ ADD THIS: Vision Camera maven
        maven {
            url "$rootDir/../node_modules/react-native-vision-camera/android/maven"
        }

        mavenCentral {
            // We don't want to fetch react-native from Maven Central as there are
            // older versions over there.
            content {
                excludeGroup "com.facebook.react"
            }
        }
        google()
        maven { url 'https://www.jitpack.io' }
    }
}
```

### 3. Update `android/app/build.gradle` (Product Flavors)

Ensure build variants are configured. Open `mobile/android/app/build.gradle`:

```gradle
android {
    namespace "com.rn082template"
    compileSdk 34

    defaultConfig {
        applicationId "com.rn082template"
        minSdkVersion 21
        targetSdkVersion 34
        versionCode 1
        versionName "1.0"
    }

    flavorDimensions "variant"
    productFlavors {
        student {
            dimension "variant"
            applicationIdSuffix ".student"
            versionNameSuffix "-student"
            resValue "string", "app_name", "MAP HMS Student"
            // ✅ VERIFY THIS EXISTS (from previous implementation)
            buildConfigField "String", "BUILD_VARIANT", "\"student\""
        }
        staff {
            dimension "variant"
            applicationIdSuffix ".staff"
            versionNameSuffix "-staff"
            resValue "string", "app_name", "MAP HMS Staff"
            // ✅ VERIFY THIS EXISTS (from previous implementation)
            buildConfigField "String", "BUILD_VARIANT", "\"staff\""
        }
    }

    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            signingConfig signingConfigs.debug
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 4. Runtime Permission Handling (Already in Code)

The `QRScannerScreen` component already handles runtime permissions via:
```typescript
const permission = await Camera.requestCameraPermission();
```

No additional Android-specific code needed!

### 5. Build & Run (Android)

```bash
cd /Users/paragmasteh/Downloads/MAP/mobile

# Clean build (if issues occur)
cd android
./gradlew clean
cd ..

# Build Student App (Debug)
npx react-native run-android --variant=studentDebug

# Build Staff App (Debug)
npx react-native run-android --variant=staffDebug

# Build Release (requires keystore setup)
# npx react-native run-android --variant=studentRelease
```

### 6. Troubleshooting (Android)

**Problem**: `CAMERA permission denied`
- **Solution**: Verify `AndroidManifest.xml` has `<uses-permission android:name="android.permission.CAMERA" />`
- **Solution**: Manually grant permission: Settings → Apps → MAP HMS → Permissions → Camera → Allow

**Problem**: Build fails with "Could not resolve react-native-vision-camera"
- **Solution**: Add maven repository to `android/build.gradle` (see step 2)
- **Solution**: Sync Gradle: Android Studio → File → Sync Project with Gradle Files

**Problem**: Black screen or "No camera device found"
- **Solution**: Check if running on emulator → Use a physical device or AVD with camera enabled
- **Solution**: Restart the app after granting camera permission

**Problem**: BuildConfig.BUILD_VARIANT not found
- **Solution**: Ensure `buildConfigField` is in both `student` and `staff` flavors
- **Solution**: Clean and rebuild: `cd android && ./gradlew clean && cd .. && npx react-native run-android`

**Problem**: Multiple build errors after adding vision-camera
- **Solution**: Increase heap size in `android/gradle.properties`:
  ```properties
  org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=512m
  ```

---

## Assets Configuration

### Logo for QR Code

Ensure logo exists at: **`mobile/assets/icon.png`**

**Requirements**:
- Format: PNG
- Size: 512x512px or 1024x1024px
- Transparent background (optional, but recommended)
- Purpose: Displayed in center of student QR code

**If missing**, create a placeholder:

```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
mkdir -p assets
# Download or create icon.png
```

Or update `StudentQRCode.tsx` to remove logo:

```typescript
<QRCode
  value={qrData}
  size={size}
  backgroundColor="white"
  color="black"
  // Remove these 4 lines if no logo
  // logo={require('../../assets/icon.png')}
  // logoSize={size * 0.2}
  // logoBackgroundColor="white"
  // logoBorderRadius={8}
/>
```

---

## Testing Camera Permissions

### iOS Simulator
**Note**: iOS Simulator does NOT support camera. You MUST use a physical device.

**Steps**:
1. Connect iPhone via USB
2. Trust computer on device
3. Run: `npx react-native run-ios --device "YourDeviceName"`
4. Open QR Scanner → Permission prompt appears
5. Grant camera access
6. Test QR scanning

### Android Emulator
**Steps**:
1. Open AVD Manager in Android Studio
2. Edit your emulator
3. **Advanced Settings** → **Camera** → Set to "Emulated" or "Webcam"
4. Start emulator
5. Run: `npx react-native run-android --variant=staffDebug`
6. Open QR Scanner → Permission prompt
7. Grant permission
8. Test with QR code displayed on screen

### Physical Devices (Recommended)

**iOS**:
```bash
npx react-native run-ios --device
```

**Android**:
```bash
# Enable USB debugging on device
# Connect via USB
npx react-native run-android
```

---

## Verifying Installation

### Check Camera Permission Status

Add this to test camera availability:

```typescript
import { Camera } from 'react-native-vision-camera';

// Check current permission status
const cameraPermission = await Camera.getCameraPermissionStatus();
console.log('Camera permission:', cameraPermission);
// Possible values: 'granted', 'denied', 'not-determined', 'restricted'

// Request permission
const newPermission = await Camera.requestCameraPermission();
console.log('New permission:', newPermission);
```

### Test QR Generation

```typescript
// In Student App
navigation.navigate('GatePass');
// Tap "📱 QR" button
// QR should display with student info
```

### Test QR Scanning

```typescript
// In Staff App
navigation.navigate('GuardDashboard');
// Tap "QR Scanner"
// Camera should open (after permission granted)
// Scan a student QR code
// Verification dialog should appear
```

---

## Production Considerations

### 1. App Store (iOS)

**Info.plist Requirements**:
- All usage descriptions must be clear and specific
- Apple may reject vague descriptions like "For app functionality"
- Use: "To scan student ID QR codes for secure gate entry/exit tracking"

**App Store Connect**:
- Declare camera usage in app review notes
- Provide test QR codes for reviewers
- Include screenshots of permission prompts

### 2. Google Play (Android)

**Privacy Policy**:
- Declare camera usage and data handling
- Explain why camera is required
- Include opt-out options if applicable

**Play Console**:
- Under "App Content" → "Data Safety"
- Mark "Camera" permission
- Explain: "Used to scan QR codes for student gate passes"

### 3. Testing Matrix

| Platform | Variant | Permission Flow | QR Scan | QR Display |
|----------|---------|-----------------|---------|------------|
| iOS Physical | Student | ✅ Test | N/A | ✅ Test |
| iOS Physical | Staff | ✅ Test | ✅ Test | N/A |
| Android Emulator | Student | ✅ Test | N/A | ✅ Test |
| Android Emulator | Staff | ✅ Test | ✅ Test | N/A |
| Android Physical | Student | ✅ Test | N/A | ✅ Test |
| Android Physical | Staff | ✅ Test | ✅ Test | N/A |

---

## Quick Commands Reference

```bash
# iOS
cd /Users/paragmasteh/Downloads/MAP/mobile
cd ios && pod install && cd ..
npx react-native run-ios --device

# Android
cd /Users/paragmasteh/Downloads/MAP/mobile
cd android && ./gradlew clean && cd ..
npx react-native run-android --variant=staffDebug

# Check installed packages
npm list react-native-vision-camera
npm list react-native-qrcode-svg
npm list react-native-svg

# Reinstall dependencies
rm -rf node_modules
npm install

# Reset Metro cache
npx react-native start --reset-cache
```

---

## Complete Checklist

### iOS
- [ ] `ios/Podfile` updated with Permission-Camera
- [ ] `ios/Info.plist` has NSCameraUsageDescription
- [ ] Pods installed (`pod install`)
- [ ] App builds successfully
- [ ] Camera permission requested on first scanner open
- [ ] QR scanning works on physical device
- [ ] QR display works (student app)

### Android
- [ ] `android/app/src/main/AndroidManifest.xml` has CAMERA permission
- [ ] `android/build.gradle` has vision-camera maven
- [ ] `android/app/build.gradle` has BUILD_VARIANT buildConfigField
- [ ] BuildConfigModule & BuildConfigPackage implemented
- [ ] App builds for both student & staff variants
- [ ] Camera permission requested on first scanner open
- [ ] QR scanning works (emulator or device)
- [ ] QR display works (student app)

### Assets
- [ ] `mobile/assets/icon.png` exists (or logo removed from QR)

### Code Integration
- [ ] `QRScannerScreen` imported and routed
- [ ] `StudentQRCode` component imported in GatePassScreen
- [ ] `useAuthStore` has `loadFeatureFlags()` implemented
- [ ] `featureFlagsService` implemented

---

## Next Steps After Configuration

1. **Test QR Flow End-to-End**:
   - Generate QR on student app
   - Scan with staff app
   - Verify API calls
   - Check audit logs

2. **Implement Backend Endpoints**:
   - See `BACKEND_API_ENDPOINTS_SPEC.md`
   - Create migrations for new tables
   - Implement controllers
   - Add tests

3. **Deploy to Staging**:
   - Build release APKs/IPAs
   - Test on real devices
   - Verify permissions on first launch
   - Check analytics/crash reporting

4. **UAT with Real Users**:
   - Provide test QR codes
   - Monitor permission grant rates
   - Collect feedback
   - Fix issues before production

---

**Status**: ✅ Native configuration guide complete  
**Est. Time**: 30-45 minutes (iOS + Android)  
**Difficulty**: Intermediate

**Need Help?** Check troubleshooting sections or create a GitHub issue.

