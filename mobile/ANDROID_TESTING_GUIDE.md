# 📱 Android Testing Guide - MAP-HMS Student App

## 🎯 **Quick Start (5 minutes)**

### 1. **Enable Developer Options on Your Android Phone**
```
Settings → About Phone → Tap "Build Number" 7 times
Settings → Developer Options → Enable "USB Debugging"
```

### 2. **Connect Your Phone**
```bash
# Connect via USB cable
# Allow USB debugging when prompted on phone
```

### 3. **Verify Connection**
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
adb devices
# Should show your device listed
```

### 4. **Install and Run**
```bash
# Install dependencies (if not done)
npm install

# Start Metro bundler
npm start

# In another terminal, build and install on phone
npm run android
```

---

## 🔧 **Prerequisites Check**

### **Required Software:**
- ✅ **Node.js** (18+) - Already installed
- ✅ **Android Studio** - For Android SDK
- ✅ **Java Development Kit (JDK)** - For Android builds
- ✅ **Android SDK** - API level 33+ recommended

### **Check Installation:**
```bash
# Check Node.js
node --version  # Should be 18+

# Check Java
java --version  # Should be 11+

# Check Android SDK
echo $ANDROID_HOME  # Should show SDK path

# Check ADB
adb --version  # Should show version
```

---

## 📱 **Student App Features to Test**

### **🔐 Authentication Flow**
1. **Login Screen**
   - Enter student email
   - Request OTP
   - Enter 6-digit OTP
   - Verify login success

2. **Splash Screen**
   - App startup animation
   - Auto-login if token exists

### **📋 Student Dashboard**
1. **Navigation**
   - Bottom tab navigation
   - Role-based screen access
   - Profile information

### **🚪 Out-Pass Management**
1. **Create Out-Pass**
   - Fill departure/return times
   - Add reason and destination
   - Submit for approval
   - Photo evidence (if required)

2. **View Out-Passes**
   - List of pending/approved/rejected
   - Status tracking
   - Timeline view

### **💰 Payment Features**
1. **Payment Screen**
   - Enter amount
   - Add description
   - Initiate Razorpay payment
   - Handle success/failure

2. **Payment History**
   - View past transactions
   - Filter by date/status

### **📸 QR Code Scanning**
1. **QR Scanner**
   - Camera permission request
   - Scan student QR codes
   - Validate QR data
   - Handle expired/invalid codes

### **📷 Photo Capture**
1. **Camera Integration**
   - Take photos for requests
   - Upload to S3
   - File size validation
   - Quality optimization

### **📱 Offline Support**
1. **Offline Queue**
   - Create requests offline
   - "Pending Sync" indicator
   - Auto-sync when online
   - Conflict resolution

---

## 🧪 **Testing Scenarios**

### **Scenario 1: Complete Out-Pass Flow**
```
1. Login with student credentials
2. Navigate to Out-Pass → Create
3. Fill form:
   - Departure: Today 2:00 PM
   - Return: Today 6:00 PM
   - Reason: "Medical appointment"
   - Destination: "City Hospital"
4. Submit for approval
5. Check status in Out-Pass list
6. Wait for approval notification
```

### **Scenario 2: Payment Flow**
```
1. Navigate to Payments
2. Enter amount: ₹500
3. Description: "Hostel maintenance"
4. Tap "Pay Now"
5. Complete Razorpay payment
6. Verify success message
7. Check payment history
```

### **Scenario 3: QR Code Scanning**
```
1. Navigate to QR Scanner (if available)
2. Grant camera permission
3. Scan a test QR code
4. Verify data parsing
5. Test with expired QR
6. Test with invalid format
```

### **Scenario 4: Offline Functionality**
```
1. Turn off WiFi/Mobile data
2. Try to create out-pass
3. Verify "Offline" indicator
4. Turn network back on
5. Verify auto-sync
6. Check "Pending Sync" count
```

---

## 🐛 **Common Issues & Solutions**

### **Issue: "Device not found"**
```bash
# Solution 1: Check USB debugging
adb devices

# Solution 2: Restart ADB
adb kill-server
adb start-server
adb devices

# Solution 3: Try different USB cable/port
```

### **Issue: "Build failed"**
```bash
# Solution 1: Clean build
cd android
./gradlew clean
cd ..
npm run android

# Solution 2: Check Android SDK
echo $ANDROID_HOME
# Should point to Android SDK
```

### **Issue: "Metro bundler not found"**
```bash
# Solution: Start Metro first
npm start
# Then in another terminal:
npm run android
```

### **Issue: "Permission denied"**
```bash
# Solution: Check file permissions
chmod +x android/gradlew
```

### **Issue: "App crashes on startup"**
```bash
# Solution 1: Check logs
adb logcat | grep -i error

# Solution 2: Clear app data
adb shell pm clear com.map.hms.mobile

# Solution 3: Rebuild
npm run android
```

---

## 📊 **Testing Checklist**

### **✅ Basic Functionality**
- [ ] App launches without crashes
- [ ] Login screen displays correctly
- [ ] OTP verification works
- [ ] Navigation between screens
- [ ] Profile information loads

### **✅ Out-Pass Features**
- [ ] Create out-pass form
- [ ] Form validation works
- [ ] Submit for approval
- [ ] View out-pass list
- [ ] Status updates correctly

### **✅ Payment Features**
- [ ] Payment screen loads
- [ ] Amount validation
- [ ] Razorpay integration
- [ ] Success/failure handling
- [ ] Payment history

### **✅ Camera & QR**
- [ ] Camera permission request
- [ ] Photo capture works
- [ ] QR scanner opens
- [ ] QR code parsing
- [ ] Error handling

### **✅ Offline Support**
- [ ] Offline detection
- [ ] Queue operations
- [ ] Sync when online
- [ ] Conflict resolution

### **✅ Performance**
- [ ] App startup < 3 seconds
- [ ] Smooth navigation
- [ ] No memory leaks
- [ ] Battery usage reasonable

---

## 🔍 **Debugging Commands**

### **View App Logs**
```bash
# All logs
adb logcat

# Filter for React Native
adb logcat | grep -i "ReactNative"

# Filter for specific app
adb logcat | grep "com.map.hms.mobile"

# Clear logs
adb logcat -c
```

### **App Management**
```bash
# Install app
adb install -r android/app/build/outputs/apk/debug/app-debug.apk

# Uninstall app
adb uninstall com.map.hms.mobile

# Clear app data
adb shell pm clear com.map.hms.mobile

# Force stop app
adb shell am force-stop com.map.hms.mobile
```

### **Device Information**
```bash
# Device info
adb shell getprop ro.build.version.release
adb shell getprop ro.product.model

# Screen info
adb shell wm size
adb shell wm density
```

---

## 🚀 **Advanced Testing**

### **Performance Testing**
```bash
# Monitor CPU usage
adb shell top | grep "com.map.hms.mobile"

# Monitor memory
adb shell dumpsys meminfo com.map.hms.mobile

# Monitor battery
adb shell dumpsys batterystats com.map.hms.mobile
```

### **Network Testing**
```bash
# Test with different network conditions
# Use Android Studio Network Profiler
# Test offline/online transitions
```

### **Security Testing**
```bash
# Check for sensitive data in logs
adb logcat | grep -i "password\|token\|key"

# Verify HTTPS connections
# Check certificate pinning
```

---

## 📱 **Device-Specific Notes**

### **Samsung Devices**
- May need to enable "Install unknown apps"
- Check for Samsung-specific permissions

### **OnePlus Devices**
- May need to disable "Optimize battery usage"
- Check for OnePlus-specific settings

### **Xiaomi Devices**
- May need to enable "Install via USB"
- Check MIUI-specific permissions

### **Google Pixel**
- Usually works out of the box
- Check for Google Play Services

---

## 🎯 **Expected Results**

### **Successful Test Run Should Show:**
1. ✅ App installs without errors
2. ✅ Login screen appears
3. ✅ Navigation works smoothly
4. ✅ All screens load correctly
5. ✅ Camera/QR features work
6. ✅ Offline queue functions
7. ✅ No crashes or freezes

### **Performance Benchmarks:**
- **Startup time:** < 3 seconds
- **Screen transitions:** < 500ms
- **Memory usage:** < 200MB
- **Battery drain:** < 5% per hour

---

## 📞 **Troubleshooting Support**

### **If You Get Stuck:**
1. Check the logs: `adb logcat`
2. Try a clean build: `cd android && ./gradlew clean`
3. Restart Metro: `npm start`
4. Check device connection: `adb devices`

### **Common Error Messages:**
- **"Device not found"** → Check USB debugging
- **"Build failed"** → Clean build and retry
- **"Metro not found"** → Start Metro bundler first
- **"Permission denied"** → Check file permissions

---

## 🎉 **Ready to Test!**

Your Android phone is ready for testing the MAP-HMS Student App! 

**Next Steps:**
1. Connect your phone
2. Run `npm run android`
3. Test the student features
4. Report any issues

**Happy Testing!** 📱✨

---

**Last Updated:** October 7, 2025  
**App Version:** 0.1.0  
**React Native:** 0.72.6  
**Target Android:** API 33+



