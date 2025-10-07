/**
 * Jest mock for react-native-keychain
 * Provides in-memory secure storage for tests
 */

let storage: Record<string, { username: string; password: string }> = {};

export const ACCESSIBLE = {
  WHEN_UNLOCKED: 'AccessibleWhenUnlocked',
  AFTER_FIRST_UNLOCK: 'AccessibleAfterFirstUnlock',
  ALWAYS: 'AccessibleAlways',
  WHEN_PASSCODE_SET_THIS_DEVICE_ONLY: 'AccessibleWhenPasscodeSetThisDeviceOnly',
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AccessibleAfterFirstUnlockThisDeviceOnly',
  ALWAYS_THIS_DEVICE_ONLY: 'AccessibleAlwaysThisDeviceOnly',
};

export const ACCESS_CONTROL = {
  USER_PRESENCE: 'UserPresence',
  BIOMETRY_ANY: 'BiometryAny',
  BIOMETRY_CURRENT_SET: 'BiometryCurrentSet',
  DEVICE_PASSCODE: 'DevicePasscode',
  APPLICATION_PASSWORD: 'ApplicationPassword',
  BIOMETRY_ANY_OR_DEVICE_PASSCODE: 'BiometryAnyOrDevicePasscode',
  BIOMETRY_CURRENT_SET_OR_DEVICE_PASSCODE: 'BiometryCurrentSetOrDevicePasscode',
};

export const AUTHENTICATION_TYPE = {
  DEVICE_PASSCODE_OR_BIOMETRICS: 'AuthenticationWithBiometricsDevicePasscode',
  BIOMETRICS: 'AuthenticationWithBiometrics',
};

export const BIOMETRY_TYPE = {
  TOUCH_ID: 'TouchID',
  FACE_ID: 'FaceID',
  FINGERPRINT: 'Fingerprint',
  FACE: 'Face',
  IRIS: 'Iris',
};

export async function setGenericPassword(
  username: string,
  password: string,
  options?: any
): Promise<false | { service: string; storage: string }> {
  const service = options?.service || 'default';
  storage[service] = { username, password };
  return { service, storage: 'memory' };
}

export async function getGenericPassword(
  options?: any
): Promise<false | { username: string; password: string; service: string; storage: string }> {
  const service = options?.service || 'default';
  const credentials = storage[service];
  
  if (!credentials) {
    return false;
  }
  
  return {
    ...credentials,
    service,
    storage: 'memory',
  };
}

export async function resetGenericPassword(options?: any): Promise<boolean> {
  const service = options?.service || 'default';
  delete storage[service];
  return true;
}

export async function hasInternetCredentials(server: string): Promise<boolean> {
  return !!storage[server];
}

export async function setInternetCredentials(
  server: string,
  username: string,
  password: string
): Promise<void> {
  storage[server] = { username, password };
}

export async function getInternetCredentials(
  server: string
): Promise<false | { username: string; password: string }> {
  return storage[server] || false;
}

export async function resetInternetCredentials(server: string): Promise<void> {
  delete storage[server];
}

export async function getSupportedBiometryType(): Promise<string | null> {
  // Mock as if device supports Face ID
  return BIOMETRY_TYPE.FACE_ID;
}

// Helper for tests to reset storage
export function __resetMockStorage(): void {
  storage = {};
}

export default {
  ACCESSIBLE,
  ACCESS_CONTROL,
  AUTHENTICATION_TYPE,
  BIOMETRY_TYPE,
  setGenericPassword,
  getGenericPassword,
  resetGenericPassword,
  hasInternetCredentials,
  setInternetCredentials,
  getInternetCredentials,
  resetInternetCredentials,
  getSupportedBiometryType,
  __resetMockStorage,
};

