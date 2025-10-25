import { NativeModules, Platform } from 'react-native';

const BuildConfigModule = NativeModules.BuildConfig || {};

const BUILD_VARIANT_FROM_NATIVE = Platform.select({
  android: BuildConfigModule.BUILD_VARIANT,
  ios: undefined, // iOS build variant will be handled by native configuration
}) as string | undefined;

const BUILD_VARIANT = (BUILD_VARIANT_FROM_NATIVE || 'student') as 'student' | 'staff';

export const APP_CONFIG = {
  API_BASE_URL: 'http://demo-college.localhost:8000/api/v1', // Default tenant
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

