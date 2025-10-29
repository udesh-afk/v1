import { NativeModules, Platform } from 'react-native';

const BuildConfigModule = NativeModules.BuildConfig || {};

const BUILD_VARIANT_FROM_NATIVE = Platform.select({
  android: BuildConfigModule.BUILD_VARIANT,
  ios: undefined, // iOS build variant will be handled by native configuration
}) as string | undefined;

const BUILD_VARIANT = (BUILD_VARIANT_FROM_NATIVE || 'student') as 'student' | 'staff';

// Environment-specific configuration
const ENV_CONFIG = {
  production: {
    API_BASE_DOMAIN: 'mapservices.in',
    API_PROTOCOL: 'https' as const,
  },
  development: {
    API_BASE_DOMAIN: 'localhost:8000',
    API_PROTOCOL: 'http' as const,
  },
};

const IS_PRODUCTION = !__DEV__;
const ENV = IS_PRODUCTION ? ENV_CONFIG.production : ENV_CONFIG.development;

export const APP_CONFIG = {
  // Environment configuration
  API_BASE_DOMAIN: ENV.API_BASE_DOMAIN,
  API_PROTOCOL: ENV.API_PROTOCOL,
  CENTRAL_API_URL: `${ENV.API_PROTOCOL}://api.${ENV.API_BASE_DOMAIN}/v1`,
  
  APP_NAME: 'MAP HMS',
  APP_VERSION: '1.0.0',
  
  // Build variants
  BUILD_VARIANT,
  
  // API Endpoints
  ENDPOINTS: {
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    LOGOUT: '/auth/logout',
    PROFILE: '/profile',
    DASHBOARD: '/dashboard',
    GATE_PASSES: '/gate-passes',
    ATTENDANCE: '/attendance',
    COMPLAINTS: '/complaints',
    TICKETS: '/tickets',
    NOTICES: '/notices',
    SPORTS: '/sports',
    LAUNDRY: '/laundry',
    WARDEN_ROOMS: '/warden/rooms',
    WARDEN_STUDENTS: '/warden/students',
    WARDEN_REQUESTS: '/warden/requests',
    WARDEN_CHECKLIST: '/warden/checklist',
  },
  
  // Storage Keys
  STORAGE_KEYS: {
    AUTH_TOKEN: 'auth_token',
    USER_DATA: 'user_data',
    USER_ROLE: 'user_role',
    PHONE_NUMBER: 'phone_number',
  },
};

export const isStudentApp = () => APP_CONFIG.BUILD_VARIANT === 'student';
export const isStaffApp = () => APP_CONFIG.BUILD_VARIANT === 'staff';

if (__DEV__) {
  // eslint-disable-next-line no-console
  console.log('[APP] Build variant:', APP_CONFIG.BUILD_VARIANT);
}

export default APP_CONFIG;

