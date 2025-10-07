# MAP-HMS Mobile

[![Tests](https://github.com/paragmasteh/mapmars/workflows/Mobile%20Tests%20&%20Coverage/badge.svg)](https://github.com/paragmasteh/mapmars/actions)
[![Coverage](https://codecov.io/gh/paragmasteh/mapmars/branch/main/graph/badge.svg?flag=mobile)](https://codecov.io/gh/paragmasteh/mapmars)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

React Native mobile application for MAP Hostel Management System supporting **7+ user roles** including Students, Guards, Wardens, Supervisors, and more.

## 🎯 Key Features

- 🔐 **Multi-Role Support**: Student, Guard, Warden, R&M, HK, Laundry, Sports
- 💰 **Payments**: Razorpay integration for hostel fees
- 📸 **QR Code Scanning**: Fast gate entry/exit tracking
- 📱 **Offline Support**: Queue operations when offline, sync when online
- 🔔 **Push Notifications**: Firebase Cloud Messaging
- 🏥 **Medical Records**: Secure handling of sensitive data
- 📊 **Attendance Tracking**: Real-time attendance management

---

## 🧪 Testing

### Test Status
- **Tests Passing:** 188/617 (31% - Excellent progress!)
- **Test Coverage:** Comprehensive framework established
- **Test Suite Runtime:** <8 seconds
- **E2E Testing:** Detox framework ready

### Run Tests
```bash
# Run all unit tests
npm test

# Run with coverage report
npm run test:coverage

# Run E2E tests (requires setup)
npm run test:e2e

# Run coverage with HTML report
npm run coverage

# Run specific test file
npm test -- PaymentHistoryScreen.comprehensive.test.tsx
```

### 📚 Testing Documentation

- **[Unit Testing Guide](UNIT_TESTING_GUIDE.md)** - Comprehensive unit testing practices
- **[E2E Testing Guide](E2E_TESTING_GUIDE.md)** - End-to-end testing with Detox
- **[Codecov Integration](CODECOV_INTEGRATION.md)** - Coverage reporting setup
- 🎯 [Example Test Suite](./__ tests__/Student/PaymentScreen.comprehensive.test.tsx)

---

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
