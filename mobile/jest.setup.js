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

// Suppress console warnings in tests
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
};
