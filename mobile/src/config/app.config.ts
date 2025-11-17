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
    API_BASE_DOMAIN: 'admin.mapservices.in', // AWS Production Server
    API_PROTOCOL: 'https' as const,
  },
  development: {
    API_BASE_DOMAIN: 'localhost:8000',
    API_PROTOCOL: 'http' as const,
  },
};

// Frontend-only mode: Disable all API calls and use mock data
const FRONTEND_ONLY_MODE = true; // Set to true to disable API calls for frontend development
// const FRONTEND_ONLY_MODE = false; // Set to false to enable API calls

// Production: Use production API at admin.mapservices.in (AWS)
const IS_PRODUCTION = true; // Use production API (https://admin.mapservices.in/api/v1)
// const IS_PRODUCTION = false; // Use local backend (http://localhost:8000) for development
const ENV = IS_PRODUCTION ? ENV_CONFIG.production : ENV_CONFIG.development;

export const APP_CONFIG = {
  // Environment configuration
  API_BASE_DOMAIN: ENV.API_BASE_DOMAIN,
  API_PROTOCOL: ENV.API_PROTOCOL,
  // Central API URL: https://admin.mapservices.in/api/v1 (AWS Production)
  // or http://localhost:8000/api/v1 (development)
  CENTRAL_API_URL: IS_PRODUCTION 
    ? `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`
    : `${ENV.API_PROTOCOL}://${ENV.API_BASE_DOMAIN}/api/v1`,
  
  APP_NAME: 'MAP HMS',
  APP_VERSION: '1.0.0',
  
  // Frontend-only mode flag
  FRONTEND_ONLY_MODE,
  
  // Build variants
  BUILD_VARIANT,
  
  // API Endpoints
  ENDPOINTS: {
    // Authentication (mobile routes require /mobile prefix)
    SEND_OTP: '/mobile/auth/send-otp',
    VERIFY_OTP: '/mobile/auth/verify-otp',
    LOGOUT: '/auth/logout',
    // Profile endpoint - use /auth/me which is the standard endpoint
    PROFILE: '/auth/me',
    
    // Common endpoints
    DASHBOARD: '/dashboard',
    ATTENDANCE: '/attendance',
    TICKETS: '/tickets',
    NOTICES: '/notices',
    NOTIFICATIONS: '/notifications',
    
    // Gate Pass / OutPass (backend uses 'outpass')
    GATE_PASSES: '/gate-passes',  // Student endpoint
    OUTPASSES: '/outpass',        // Staff endpoint (backend uses singular)
    
    // Complaints (maps to tickets)
    COMPLAINTS: '/tickets',
    
    // Warden-specific endpoints
    WARDEN_ROOMS: '/warden/rooms',
    WARDEN_STUDENTS: '/warden/students',
    WARDEN_REQUESTS: '/warden/requests',
    WARDEN_CHECKLIST: '/warden/checklist',
    WARDEN_UNMARKED: '/warden/unmarked',
    
    // Gate operations (Guard role)
    GATE_ENTRIES: '/gate/entries',
    GATE_IN: '/gate/in',
    GATE_OUT: '/gate/out',
    GATE_SCAN: '/gate/scan',
    
    // Offline queue sync
    OFFLINE_SYNC: '/offline/sync',
    OFFLINE_HISTORY: '/offline/history',
    
    // Rector-specific
    RECTOR_APPROVALS: '/rector/approvals',
    RECTOR_DASHBOARD: '/rector/dashboard',
    RECTOR_INCIDENTS: '/rector/incidents',
    RECTOR_INSIGHTS: '/rector/insights',
    
    // Step-up OTP
    STEPUP_OTP_REQUEST: '/stepup/otp/request',
    STEPUP_OTP_VERIFY: '/stepup/otp/verify',
    
    // PII Reveal (Audit)
    PII_REVEAL: '/audit/pii/reveal',
    
    // Admin/Campus Manager
    ADMIN_CAMPUSES: '/admin/campuses',
    ADMIN_HOSTELS: '/admin/hostels',
    ADMIN_ROOMS: '/admin/rooms',
    ADMIN_CHECKLISTS: '/admin/checklists',
    ADMIN_NOTICES: '/admin/notices',
    ADMIN_ALLOCATIONS: '/admin/allocations',
    ADMIN_IMPORTS_STUDENTS: '/admin/imports/students',
    ADMIN_IMPORTS_ROOM_ALLOTMENTS: '/admin/imports/room-allotments',
    STUDENTS: '/students',
    ROOM_ALLOCATIONS: '/room-allocations',
    
    // Feature-flagged modules
    SPORTS: '/sports',
    SPORTS_FACILITIES: '/sports/facilities',
    SPORTS_BLOCKOUTS: '/sports/facilities',
    SPORTS_EVENTS: '/sports/events',
    SPORTS_MONITORING: '/sports/facilities',
    SPORTS_FACILITY_BOOKINGS: '/sports/facility-bookings',
    LAUNDRY: '/laundry',
    LAUNDRY_REQUESTS: '/laundry/requests',
    LAUNDRY_METRICS: '/laundry/metrics',
    LAUNDRY_CYCLES: '/laundry/cycles',
    
    // New endpoints
    LEAVES: '/leaves',
    SICK_LEAVES: '/sick-leaves',
    GUEST_ENTRIES: '/guest-entries',
    ROOM_CHANGES: '/room-changes',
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

