export const APP_CONFIG = {
  API_BASE_URL: 'http://demo-college.localhost:8000/api/v1',
  APP_NAME: 'MAP HMS',
  APP_VERSION: '1.0.0',
  
  // Build variants
  BUILD_VARIANT: process.env.BUILD_VARIANT || 'student', // 'student' or 'staff'
  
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

