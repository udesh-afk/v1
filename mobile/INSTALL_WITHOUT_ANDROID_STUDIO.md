# 📱 Install Student App Without Android Studio

## 🎯 **Easiest Solution: Use Expo Go**

Since you're not familiar with Android Studio, here's the simplest way to get the student app on your phone:

### Step 1: Install Expo Go on Your Phone
1. Open **Google Play Store** on your Android phone
2. Search for **"Expo Go"**
3. Install the app

### Step 2: Convert Project to Expo (I'll do this for you)
I'll convert the React Native project to work with Expo Go, which is much simpler.

### Step 3: Run the App
1. I'll start the Expo development server
2. You'll get a QR code
3. Scan the QR code with Expo Go app
4. The app will load on your phone!

## 🔧 **Alternative: Direct APK Installation**

If you prefer a direct APK installation:

### Step 1: Build APK
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile/android
./gradlew assembleDebug
```

### Step 2: Install APK
```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

## 📱 **What You'll Get**

Once installed, the student app will have:

- ✅ **Secure Login** with OTP verification
- ✅ **Payment Processing** (Razorpay integration)
- ✅ **QR Code Scanning** for gate entry/exit
- ✅ **Out-pass Management** (request, view, track)
- ✅ **Room Maintenance** requests with photo evidence
- ✅ **Housekeeping Requests** with photo evidence
- ✅ **Attendance Viewing** (real-time data)
- ✅ **Push Notifications** (Firebase)
- ✅ **Offline Support** (queue operations)

## 🚀 **Recommended Approach**

**I recommend using Expo Go** because:
- ✅ No Android Studio required
- ✅ No complex Gradle configuration
- ✅ Easy to test and iterate
- ✅ Works on any Android device
- ✅ Can be shared easily
- ✅ Real-time updates

## 📞 **Next Steps**

1. **Install Expo Go** on your phone from Google Play Store
2. **Let me know** and I'll convert the project to Expo
3. **I'll start the server** and give you a QR code
4. **Scan the QR code** with Expo Go
5. **Test the app** on your phone!

This is the **easiest and fastest** way to get the student app working on your phone without any complex setup!

Would you like me to proceed with the Expo Go conversion?
