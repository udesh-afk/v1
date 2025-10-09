# 🚀 Quick Start with Expo Go

## 📱 **You're All Set!**

Since you have Expo Go installed, here's the quickest way to get the student app running:

### **Step 1: Install Dependencies**
Open Terminal and run:
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npm install expo
npm install @react-navigation/native @react-navigation/stack
npm install react-native-screens react-native-safe-area-context
```

### **Step 2: Start Expo**
```bash
npx expo start
```

### **Step 3: Scan QR Code**
1. Open **Expo Go** app on your phone
2. Scan the QR code that appears in the terminal
3. The app will load on your phone!

## 🎯 **What You'll See**

The demo app will show:
- 🏠 **Home Screen** with navigation buttons
- 🔐 **Login Screen** (OTP-based)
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
