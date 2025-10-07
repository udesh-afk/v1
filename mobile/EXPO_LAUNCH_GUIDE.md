# 🚀 Expo Launch Guide - MAP-HMS Student App

## 📱 **Manual Launch Instructions**

Since the terminal seems to have issues, here are the manual steps to launch Expo:

### **Step 1: Open Terminal**
Open a new Terminal window and navigate to the mobile directory:
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
```

### **Step 2: Launch Expo**
Run one of these commands:

**Option A: Standard Launch**
```bash
npx expo start
```

**Option B: Clear Cache Launch**
```bash
npx expo start --clear
```

**Option C: Tunnel Mode (if network issues)**
```bash
npx expo start --tunnel
```

**Option D: LAN Mode (if local network issues)**
```bash
npx expo start --lan
```

### **Step 3: Scan QR Code**
1. **Open Expo Go** app on your phone
2. **Scan the QR code** that appears in the terminal
3. **The app will load** on your phone!

## 🎯 **What You'll See**

The demo app will have:
- 🏠 **Home Screen** with navigation buttons
- 🔐 **Login Screen** (OTP-based authentication)
- 💳 **Payments Screen** (Razorpay integration)
- 📱 **QR Scanner Screen** (Gate entry/exit)
- 🚪 **Out-Pass Screen** (Request management)

## 🔧 **If You Get Errors**

If you encounter any issues:

1. **Check if App.js exists**:
   ```bash
   ls -la App.js
   ```

2. **Check if dependencies are installed**:
   ```bash
   npm list expo
   ```

3. **Try different start methods**:
   ```bash
   npx expo start --tunnel
   npx expo start --lan
   npx expo start --clear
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
