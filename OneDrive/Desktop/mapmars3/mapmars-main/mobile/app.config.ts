/**
 * Expo App Configuration
 * 
 * Supports two app variants:
 * - Student App (default): For students only
 * - Staff App: For all operational roles
 * 
 * Set APP_VARIANT environment variable to 'student' or 'staff'
 */

import { ExpoConfig, ConfigContext } from 'expo/config';

// Load configuration from app.config.json if it exists
let appConfig: any = {};
try {
  appConfig = require('./app.config.json');
} catch (error) {
  console.warn('app.config.json not found, using defaults. Copy app.config.sample.json to app.config.json');
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const variant = process.env.APP_VARIANT || 'student';
  const isStudent = variant === 'student';

  return {
    ...config,
    name: isStudent ? 'MAP HMS Student' : 'MAP HMS Staff',
    slug: isStudent ? 'map-hms-student' : 'map-hms-staff',
    version: '1.0.0',
    orientation: 'portrait',
    icon: isStudent ? './assets/icon-student.png' : './assets/icon-staff.png',
    userInterfaceStyle: 'light',
    splash: {
      image: isStudent ? './assets/splash-student.png' : './assets/splash-staff.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: isStudent ? 'com.mapmars.hmsstudent' : 'com.mapmars.hmsstaff',
    },
    android: {
      adaptiveIcon: {
        foregroundImage: isStudent ? './assets/adaptive-icon-student.png' : './assets/adaptive-icon-staff.png',
        backgroundColor: '#FFFFFF',
      },
      package: isStudent ? 'com.mapmars.hmsstudent' : 'com.mapmars.hmsstaff',
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: [
      'expo-camera',
      'expo-image-picker',
      'expo-notifications',
    ],
    extra: {
      appVariant: variant,
      apiBase: appConfig.API_BASE || 'http://localhost:8000/api/v1',
      apiBaseStudent: appConfig.API_BASE_STUDENT || appConfig.API_BASE || 'http://localhost:8000/api/v1',
      apiBaseStaff: appConfig.API_BASE_STAFF || appConfig.API_BASE || 'http://localhost:8000/api/v1',
      deviceUuid: appConfig.DEVICE_UUID || '',
      hostelId: appConfig.HOSTEL_ID || null,
      environment: appConfig.ENVIRONMENT || 'development',
      analyticsEnabled: appConfig.ANALYTICS_ENABLED !== false,
      sentryDsn: appConfig.SENTRY_DSN || '',
      enableOfflineSync: appConfig.ENABLE_OFFLINE_SYNC !== false,
      enablePushNotifications: appConfig.ENABLE_PUSH_NOTIFICATIONS !== false,
    },
  };
};

