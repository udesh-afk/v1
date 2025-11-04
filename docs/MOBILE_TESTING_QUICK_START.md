# Mobile Testing Quick Start Guide - Student App 21 Points

## Device Connected - Ready to Test! 📱

---

## Step 1: Detect Device Platform

### Check Device Connection
```bash
# Android
adb devices

# iOS (if connected via USB)
# Check via Xcode or iOS device in Finder
```

---

## Step 2: Build and Install App

### For Android Device
```bash
cd mobile
npm install  # or yarn install
npm run android  # or yarn android
```

### For iOS Device
```bash
cd mobile
npm install  # or yarn install
cd ios && pod install && cd ..
npm run ios  # or yarn ios
```

---

## Step 3: Execute Test Checklist

### Priority Test Areas (Start Here)

1. **Dashboard (Points 1-3)** - High Priority
   - Header logos display
   - Time-based greeting
   - Services grid

2. **Tickets Screen (Points 4-6)** - High Priority
   - Ticket preview layout
   - Create ticket form
   - Terminology

3. **New Features (Points 7-18)** - High Priority
   - Leaves feature
   - Sick Leave feature
   - Guest Entry feature
   - Room Change feature

4. **GatePass & Details (Points 19-21)** - Medium Priority
   - GatePass layout
   - Ticket detail screen

---

## Step 4: Document Results

### For Each Test Point
- [ ] Test executed
- [ ] Result (Pass/Fail)
- [ ] Screenshots (if issue found)
- [ ] Notes/Comments

---

## Quick Test Commands

### Check Device Connection
```bash
# Android
adb devices
adb shell getprop ro.product.model

# iOS
# Check via Xcode → Window → Devices and Simulators
```

### Build Commands
```bash
# Android
cd mobile && npm run android

# iOS  
cd mobile && npm run ios
```

### Logs
```bash
# Android logs
adb logcat | grep -i "react"

# iOS logs
# Check via Xcode or Console app
```

---

**Ready to start testing!** 🚀

---

**Document End**

