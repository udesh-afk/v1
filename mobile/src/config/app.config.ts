/**
 * App Configuration
 * Centralized configuration management with environment support
 */

import Config from 'react-native-config';

export interface AppConfig {
  apiBaseUrl: string;
  environment: 'development' | 'staging' | 'production';
  razorpay: {
    keyId: string;
  };
  firebase: {
    apiKey: string;
    projectId: string;
    messagingSenderId: string;
    appId: string;
  };
  aws: {
    region: string;
    s3Bucket: string;
  };
  sentry: {
    dsn: string;
    enabled: boolean;
  };
  features: {
    payments: boolean;
    offline: boolean;
    pushNotifications: boolean;
    analytics: boolean;
  };
  app: {
    version: string;
    buildNumber: string;
  };
}

export const appConfig: AppConfig = {
  apiBaseUrl: Config.API_BASE_URL || 'http://localhost:8000/api/v1',
  environment: (Config.ENVIRONMENT as any) || 'development',
  razorpay: {
    keyId: Config.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  },
  firebase: {
    apiKey: Config.FIREBASE_API_KEY || '',
    projectId: Config.FIREBASE_PROJECT_ID || '',
    messagingSenderId: Config.FIREBASE_MESSAGING_SENDER_ID || '',
    appId: Config.FIREBASE_APP_ID || '',
  },
  aws: {
    region: Config.AWS_REGION || 'ap-south-1',
    s3Bucket: Config.AWS_S3_BUCKET || '',
  },
  sentry: {
    dsn: Config.SENTRY_DSN || '',
    enabled: Config.ENVIRONMENT === 'production',
  },
  features: {
    payments: Config.ENABLE_PAYMENTS === 'true',
    offline: Config.ENABLE_OFFLINE === 'true',
    pushNotifications: Config.ENABLE_PUSH_NOTIFICATIONS === 'true',
    analytics: Config.ENABLE_ANALYTICS === 'true',
  },
  app: {
    version: Config.APP_VERSION || '1.0.0',
    buildNumber: Config.BUILD_NUMBER || '1',
  },
};

// Validate required configuration
export function validateConfig(): void {
  const errors: string[] = [];

  if (!appConfig.apiBaseUrl) {
    errors.push('API_BASE_URL is required');
  }

  if (appConfig.features.payments && !appConfig.razorpay.keyId) {
    errors.push('RAZORPAY_KEY_ID is required when payments are enabled');
  }

  if (appConfig.features.pushNotifications && !appConfig.firebase.apiKey) {
    errors.push('FIREBASE_API_KEY is required when push notifications are enabled');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join('\n')}`);
  }
}

// Initialize Sentry if enabled
export function initializeMonitoring(): void {
  if (appConfig.sentry.enabled && appConfig.sentry.dsn) {
    // Sentry initialization will be done in App.tsx
  }
}

