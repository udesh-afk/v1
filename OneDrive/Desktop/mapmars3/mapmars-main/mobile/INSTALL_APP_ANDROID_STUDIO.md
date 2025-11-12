# 📱 Install Student App - Android Studio Method

Since we're having Gradle configuration issues with the CLI, let's use **Android Studio** which handles all the configuration automatically.

## ✅ Prerequisites

You already have:
- ✅ Android Studio installed
- ✅ Android device connected (RZCY405VAPD)
- ✅ Java 17 installed
- ✅ Metro bundler running

## 🚀 Steps to Install the App

### Step 1: Open Project in Android Studio

1. Launch **Android Studio**
2. Click **Open** (or File > Open)
3. Navigate to and select: `/Users/paragmasteh/Downloads/MAP/mobile/android`
4. Click **Open**

### Step 2: Configure JDK (Important!)

1. Once the project opens, go to **File > Project Structure** (or press `⌘;`)
2. Under **SDK Location**, set:
   - **JDK location**: `/opt/homebrew/opt/openjdk@17`
3. Click **Apply** then **OK**

### Step 3: Sync Gradle

1. Android Studio will show a banner saying "Gradle files have changed"
2. Click **Sync Now**
3. Wait for Gradle sync to complete (this may take a few minutes)

### Step 4: Select Your Device

1. In the top toolbar, you should see a device dropdown
2. Select your device: **RZCY405VAPD** (realme RMX3830)
3. If you don't see it, make sure USB debugging is enabled

### Step 5: Run the App

1. Click the green **Run** button (▶️) in the top toolbar
2. Or press `^R` (Control + R)
3. Android Studio will:
   - Build the APK
   - Install it on your device
   - Launch the app automatically

## 🎉 That's It!

The app should now install and launch on your phone!

## 🐛 Troubleshooting

### If Gradle sync fails:

1. Go to **File > Invalidate Caches > Invalidate and Restart**
2. After restart, try syncing again

### If build fails with Java errors:

1. Close Android Studio
2. In Terminal, run:
   ```bash
   export JAVA_HOME=/opt/homebrew/opt/openjdk@17
   open -a "Android Studio"
   ```
3. This ensures Android Studio uses Java 17

### If device not showing:

1. Run in Terminal: `adb devices`
2. If device shows as "unauthorized", check your phone for USB debugging prompt
3. If still not showing, run: `adb kill-server && adb start-server`

### If Metro bundler connection fails:

Make sure Metro is running in a separate terminal:
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npx react-native start
```

## 📱 Testing the App

Once installed, test these features:
1. **Login** - Use student credentials from demo guide
2. **Dashboard** - View announcements and notifications
3. **Out-pass** - Create and view out-pass requests
4. **Offline Mode** - Turn off WiFi and test offline functionality
5. **Payments** - Test Razorpay integration (sandbox mode)

## 🔄 Rebuilding

If you make code changes:
1. Just click the **Run** button again in Android Studio
2. It will rebuild and reinstall automatically

## 📊 View Logs

To see React Native logs in Android Studio:
1. Open the **Logcat** tab at the bottom
2. Filter by: `ReactNative` or `ReactNativeJS`

---

**This method is the most reliable way to build and install React Native apps when there are Gradle configuration issues!**

