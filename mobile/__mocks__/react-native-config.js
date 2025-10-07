/**
 * Jest mock for react-native-config
 * Provides test environment variables
 */

export default {
  API_BASE_URL: 'http://localhost:8000/api/v1',
  ENVIRONMENT: 'test',
  DEVICE_UUID: 'TEST-DEVICE-UUID',
  HOSTEL_ID: '1',
  RAZORPAY_KEY_ID: 'rzp_test_mock_key',
  FIREBASE_API_KEY: 'test_firebase_key',
  FIREBASE_PROJECT_ID: 'test_project',
  FIREBASE_MESSAGING_SENDER_ID: '123456',
  FIREBASE_APP_ID: 'test_app_id',
  AWS_REGION: 'ap-south-1',
  AWS_S3_BUCKET: 'test-bucket',
  SENTRY_DSN: '',
  ENABLE_PAYMENTS: 'false',
  ENABLE_OFFLINE: 'true',
  ENABLE_PUSH_NOTIFICATIONS: 'false',
  ENABLE_ANALYTICS: 'false',
  APP_VERSION: '1.0.0',
  BUILD_NUMBER: '1',
};

