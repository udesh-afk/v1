# 📱 Expo Go Instructions - MAP-HMS Student App

## 🚀 **Quick Start (Manual Steps)**

Since the terminal seems to have issues, here are the manual steps to get the app running:

### **Step 1: Install Expo CLI**
Open Terminal and run:
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npm install -g @expo/cli
```

### **Step 2: Install Dependencies**
```bash
npm install expo@~49.0.0
npm install @react-navigation/native@^6.1.7
npm install @react-navigation/stack@^6.3.17
npm install react-native-screens@~3.22.0
npm install react-native-safe-area-context@4.6.3
```

### **Step 3: Create App.js**
I've already created the `App.js` file with a demo app. It should be in your mobile directory.

### **Step 4: Start Expo**
```bash
npx expo start
```

### **Step 5: Scan QR Code**
1. Open **Expo Go** app on your phone
2. Scan the QR code that appears in the terminal
3. The app will load on your phone!

## 🎯 **What You'll See**

The demo app will have:
- 🏠 **Home Screen** with navigation buttons
- 🔐 **Login Screen** (OTP-based authentication)
- 💳 **Payments Screen** (Razorpay integration)
- 📱 **QR Scanner Screen** (Gate entry/exit)
- 🚪 **Out-Pass Screen** (Request management)

## 🔧 **If You Get Errors**

If you encounter any issues:

1. **Clear cache**:
   ```bash
   npx expo start --clear
   ```

2. **Use tunnel mode**:
   ```bash
   npx expo start --tunnel
   ```

3. **Use local network**:
   ```bash
   npx expo start --lan
   ```

## 📱 **Testing the App**

Once the app loads on your phone:
1. **Navigate** between screens using the buttons
2. **Test** the basic functionality
3. **Check** if all screens load properly
4. **Verify** the navigation works

## 🎉 **Success!**

If you can see the app on your phone and navigate between screens, the basic setup is working! 

The full functionality (payments, QR scanning, etc.) will be implemented in the next steps, but you now have a working mobile app that you can test and develop further.

**Ready to start? Run the commands above and let me know when you see the QR code!** 🚀
