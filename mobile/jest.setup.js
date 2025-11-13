// Jest setup file
// Note: react-native-gesture-handler/jestSetup is optional

// Mock react-native modules
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  // Avoid TurboModule issues by not spreading the entire RN object
  return {
    Alert: {
      alert: jest.fn(),
    },
    Platform: {
      OS: 'ios',
      select: jest.fn((obj) => obj.ios || obj.default),
    },
    View: RN.View,
    Text: RN.Text,
    ScrollView: RN.ScrollView,
    TouchableOpacity: RN.TouchableOpacity,
    StyleSheet: RN.StyleSheet,
    RefreshControl: RN.RefreshControl,
    Modal: RN.Modal,
    TextInput: RN.TextInput,
    Switch: RN.Switch,
    Image: RN.Image,
    ActivityIndicator: RN.ActivityIndicator,
  };
});

// Mock @react-native-community modules
jest.mock('@react-native-community/datetimepicker', () => {
  return jest.fn();
});

jest.mock('@react-native-community/netinfo', () => {
  return {
    fetch: jest.fn(() => Promise.resolve({ isConnected: true })),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  };
});

// Mock react-native-vector-icons
jest.mock('react-native-vector-icons/Ionicons', () => 'Ionicons');

// Mock react-native-haptic-feedback
jest.mock('react-native-haptic-feedback', () => ({
  trigger: jest.fn(),
}));

// Mock MMKV
jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn(() => ({
    set: jest.fn(),
    getString: jest.fn(),
    getNumber: jest.fn(),
    getBoolean: jest.fn(),
    delete: jest.fn(),
    clearAll: jest.fn(),
  })),
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

// Silence console warnings in tests
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
};

