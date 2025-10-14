import '@testing-library/jest-native/extend-expect';
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(() => Promise.resolve({ isConnected: true, isInternetReachable: true })),
}));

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

jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn().mockResolvedValue(true),
  show: jest.fn().mockResolvedValue(true),
  getVisibilityStatus: jest.fn().mockResolvedValue('hidden'),
}));

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(() => Promise.resolve()),
  getGenericPassword: jest.fn(() => Promise.resolve({ password: 'mock-token' })),
  resetGenericPassword: jest.fn(() => Promise.resolve()),
}));

jest.mock('react-native-qrcode-scanner', () => {
  const React = require('react');
  return React.forwardRef((props, ref) => React.createElement('QRCodeScanner', { ...props, ref }));
});

jest.mock('react-native-permissions', () => ({
  check: jest.fn(() => Promise.resolve('granted')),
  request: jest.fn(() => Promise.resolve('granted')),
  PERMISSIONS: {
    IOS: { CAMERA: 'ios.permission.CAMERA' },
    ANDROID: { CAMERA: 'android.permission.CAMERA' },
  },
  RESULTS: {
    GRANTED: 'granted',
    DENIED: 'denied',
    BLOCKED: 'blocked',
  },
}));

global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
};
