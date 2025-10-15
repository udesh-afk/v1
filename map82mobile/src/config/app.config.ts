/**
 * App Configuration
 * Centralized configuration management with environment support
 */

// App configuration without react-native-config for development
export interface AppConfig {
  apiBaseUrl: string;
  environment: 'development' | 'staging' | 'production';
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
  apiBaseUrl: 'http://192.168.0.124:8000/api/v1', // Use the IP from app.config.json
  environment: 'development',
  firebase: {
    apiKey: '',
    projectId: '',
    messagingSenderId: '',
    appId: '',
  },
  aws: {
    region: 'ap-south-1',
    s3Bucket: '',
  },
  sentry: {
    dsn: '',
    enabled: false,
  },
  features: {
    offline: true,
    pushNotifications: false,
    analytics: false,
  },
  app: {
    version: '1.0.0',
    buildNumber: '1',
  },
};

// Validate required configuration
export function validateConfig(): void {
  const errors: string[] = [];

  if (!appConfig.apiBaseUrl) {
    errors.push('API_BASE_URL is required');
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

