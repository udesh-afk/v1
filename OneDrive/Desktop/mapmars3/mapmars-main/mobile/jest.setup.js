import '@testing-library/jest-native/extend-expect';
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(() => Promise.resolve({ isConnected: true, isInternetReachable: true })),
}));

// Mock react-native-reanimated (commented out - not used in project)
// jest.mock('react-native-reanimated', () => {
//   const Reanimated = require('react-native-reanimated/mock');
//   Reanimated.default.call = () => {};
//   return Reanimated;
// });

// Mock Firebase Messaging
jest.mock('@react-native-firebase/messaging', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    getToken: jest.fn(() => Promise.resolve('mock-fcm-token')),
    requestPermission: jest.fn(() => Promise.resolve(1)),
    onMessage: jest.fn(() => jest.fn()),
    onNotificationOpenedApp: jest.fn(() => jest.fn()),
    getInitialNotification: jest.fn(() => Promise.resolve(null)),
  })),
}));

// Mock app.config.json
jest.mock('./app.config.json', () => ({
  name: 'MAP HMS Mobile',
  version: '1.0.0',
  API_BASE: 'http://localhost:8000/api/v1',
  environment: 'test',
  features: {
    attendance_module: true,
    laundry_module: false,
    sports_module: false,
    payments_module: false,
    offline_support: true,
    push_notifications: true,
    analytics: true,
  },
}));

// Mock expo-notifications (commented out - not used in project)
// jest.mock('expo-notifications', () => ({
//   setNotificationHandler: jest.fn(),
//   getPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
//   requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
//   getExpoPushTokenAsync: jest.fn(() => Promise.resolve({ data: 'mock-token' })),
//   setNotificationChannelAsync: jest.fn(),
//   AndroidImportance: {
//     MAX: 'max',
//   },
// }));

// Mock expo-device (commented out - not used in project)
// jest.mock('expo-device', () => ({
//   isDevice: true,
// }));

// Mock expo-constants (virtual module)
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: {
        API_BASE: 'http://localhost:8000/api/v1',
        environment: 'test',
      },
    },
    manifest: {},
  },
}), { virtual: true });

// Mock react-native-bootsplash
jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn().mockResolvedValue(true),
  show: jest.fn().mockResolvedValue(true),
  getVisibilityStatus: jest.fn().mockResolvedValue('hidden'),
}));

// Mock react-native-keychain
jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(() => Promise.resolve()),
  getGenericPassword: jest.fn(() => Promise.resolve({ password: 'mock-token' })),
  resetGenericPassword: jest.fn(() => Promise.resolve()),
}));

// Mock react-native-razorpay
jest.mock('react-native-razorpay', () => ({
  open: jest.fn(() => Promise.resolve({
    razorpay_payment_id: 'pay_mock123',
    razorpay_order_id: 'order_mock123',
    razorpay_signature: 'sig_mock',
  })),
}));

// Mock react-native-qrcode-scanner
jest.mock('react-native-qrcode-scanner', () => {
  const React = require('react');
  return React.forwardRef((props, ref) => {
    return React.createElement('QRCodeScanner', { ...props, ref });
  });
});

// Mock react-native-camera
jest.mock('react-native-camera', () => ({
  RNCamera: {
    Constants: {
      FlashMode: {
        off: 'off',
        on: 'on',
        auto: 'auto',
      },
    },
  },
}));

// Mock react-native-image-picker
jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn((options, callback) => {
    callback({
      assets: [{
        uri: 'file:///mock/photo.jpg',
        width: 1024,
        height: 1024,
        fileSize: 500000,
      }],
    });
  }),
  launchImageLibrary: jest.fn(),
}));

// Mock react-native-permissions
jest.mock('react-native-permissions', () => ({
  check: jest.fn(() => Promise.resolve('granted')),
  request: jest.fn(() => Promise.resolve('granted')),
  PERMISSIONS: {
    IOS: {
      CAMERA: 'ios.permission.CAMERA',
    },
    ANDROID: {
      CAMERA: 'android.permission.CAMERA',
    },
  },
  RESULTS: {
    GRANTED: 'granted',
    DENIED: 'denied',
    BLOCKED: 'blocked',
  },
}));

// Suppress console warnings in tests
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
};
