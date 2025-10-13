/**
 * Store: AuthStore
 * Purpose: Manage user authentication state and login/logout operations
 * State shape: { user: User | null, loading: boolean, error?: string }
 * Actions: login, logout, bootstrap
 * Persistence: JWT token stored securely in OS keychain storage
 * Offline behavior: Works offline, syncs authentication on reconnect
 * API deps: /auth/login, /auth/logout endpoints
 * Owner: MAP Co-Pilot
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login, logout, sendOtp, verifyOtp } from '../api/auth';
import { identify, track } from '../lib/analytics';
import { api } from '../lib/api-client';
import {
  getAuthToken as getSecureToken,
  setAuthToken as storeSecureToken,
  clearAuthToken as clearSecureToken,
} from '../lib/secure-storage';
import { ApiError } from '../lib/api-client';

export type AuthState = {
  user: ReturnType<typeof getInitialUser> | null;
  token: string | null;
  role: string | null;
  loading: boolean;
  error?: string;
  isInitialized: boolean;
  otpSent: boolean;
  otpPhone: string | null;
  devOtp: string | null; // For development only
  login: (email: string, password: string) => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
};

const getInitialUser = () => null;

/**
 * Create an auth store with specific configuration
 * @param allowedRoles - Array of roles permitted in this app variant (null = all roles allowed)
 * @param deviceName - Device identifier for audit logs (e.g., 'student-app', 'staff-app')
 * @param storeName - Storage key for persisted state
 */
export const createAuthStore = (
  allowedRoles: string[] | null = null,
  deviceName: string = 'mobile-app',
  storeName: string = 'auth-storage'
) => {
  return create<AuthState>()(
    devtools(
      persist(
        (set, get) => ({
          user: getInitialUser(),
          token: null,
          role: null,
          loading: false,
          isInitialized: false,
          otpSent: false,
          otpPhone: null,
          devOtp: null,
      /**
       * Authenticate user with email and password
       * 
       * @param email User's email address
       * @param password User's password
       * @returns Promise<void>
       * @throws Authentication error if login fails
       * @side-effects: Updates user state, tracks analytics, identifies user
       */
      async login(email: string, password: string) {
        set({ loading: true, error: undefined });
        try {
          const result = await login({
            email,
            password,
            device_name: deviceName,
          });
          
          const userRole = result.user.role || result.user.kind || 'Student';
          
          // Check if role is allowed in this app variant
          if (allowedRoles) {
            const normalizedUserRole = userRole.toLowerCase().replace(/\s+/g, '');
            const isRoleAllowed = allowedRoles.some(
              (allowedRole) => allowedRole.toLowerCase().replace(/\s+/g, '') === normalizedUserRole
            );
            
            if (!isRoleAllowed) {
              set({
                error: `Role ${userRole} is not permitted in this app`,
                loading: false,
              });
              throw new Error(`Role ${userRole} is not permitted in this app`);
            }
          }
          
          // For staff users in staff app, check if they have active hostel assignment
          if (result.user.kind === 'staff' && deviceName === 'staff-app') {
            const assignment = result.user.staff_assignment;
            
            if (!assignment || assignment.assignment_status !== 'active') {
              set({
                error: 'You are not assigned to any hostel. Please contact MAP HMS administrator.',
                loading: false,
              });
              throw new Error('You are not assigned to any hostel. Please contact MAP HMS administrator.');
            }
          }
          
          set({
            user: result.user,
            token: result.token,
            role: userRole,
            loading: false,
            isInitialized: true,
          });
          
          await storeSecureToken(result.token);
          await api.setAuthToken(result.token);
          identify(result.user.id, { email: result.user.email, kind: result.user.kind });
          track('login_success', { userId: result.user.id, deviceName });
        } catch (error) {
          const apiError = error as ApiError;
          set({
            error: apiError.title || apiError.detail || 'Unable to login',
            loading: false,
          });
          throw error;
        }
      },
      async sendOtp(phone: string) {
        set({ loading: true, error: undefined, otpSent: false, devOtp: null });
        try {
          const result = await sendOtp({
            phone,
            device_name: deviceName,
          });
          
          set({
            loading: false,
            otpSent: true,
            otpPhone: phone,
            devOtp: result.otp || null, // For development testing
          });
          
          track('otp_sent', { phone, deviceName });
        } catch (error) {
          const apiError = error as ApiError;
          set({
            error: apiError.title || apiError.detail || 'Unable to send OTP',
            loading: false,
            otpSent: false,
          });
          throw error;
        }
      },
      async verifyOtp(phone: string, otp: string) {
        set({ loading: true, error: undefined });
        try {
          const result = await verifyOtp({
            phone,
            otp,
            device_name: deviceName,
          });
          
          const userRole = result.user.role || result.user.kind || 'Student';
          
          // Check if role is allowed in this app variant
          if (allowedRoles) {
            const normalizedUserRole = userRole.toLowerCase().replace(/\s+/g, '');
            const isRoleAllowed = allowedRoles.some(
              (allowedRole) => allowedRole.toLowerCase().replace(/\s+/g, '') === normalizedUserRole
            );
            
            if (!isRoleAllowed) {
              set({
                error: `Role ${userRole} is not permitted in this app`,
                loading: false,
                otpSent: false,
                otpPhone: null,
                devOtp: null,
              });
              throw new Error(`Role ${userRole} is not permitted in this app`);
            }
          }
          
          // For staff users in staff app, check if they have active hostel assignment
          if (result.user.kind === 'staff' && deviceName === 'staff-app') {
            const assignment = result.user.staff_assignment;
            
            if (!assignment || assignment.assignment_status !== 'active') {
              set({
                error: 'You are not assigned to any hostel. Please contact MAP HMS administrator.',
                loading: false,
                otpSent: false,
                otpPhone: null,
                devOtp: null,
              });
              throw new Error('You are not assigned to any hostel. Please contact MAP HMS administrator.');
            }
          }
          
          set({
            user: result.user,
            token: result.token,
            role: userRole,
            loading: false,
            isInitialized: true,
            otpSent: false,
            otpPhone: null,
            devOtp: null,
          });
          
          await storeSecureToken(result.token);
          await api.setAuthToken(result.token);
          identify(result.user.id, { phone: result.user.phone, kind: result.user.kind });
          track('otp_login_success', { userId: result.user.id, deviceName });
        } catch (error) {
          const apiError = error as ApiError;
          set({
            error: apiError.title || apiError.detail || 'Invalid OTP',
            loading: false,
          });
          throw error;
        }
      },
      async logout() {
        set({ loading: true });
        try {
          await logout();
          track('logout', { deviceName });
        } finally {
          set({
            user: null,
            token: null,
            role: null,
            loading: false,
            isInitialized: true,
          });
          await clearSecureToken();
          await api.clearAuthToken();
        }
      },
      async bootstrap() {
        try {
          // Try secure storage first
          let token = await getSecureToken();
          
          // Migrate from old storage if needed
          if (!token) {
            const oldToken = await api.getAuthToken();
            if (oldToken) {
              await storeSecureToken(oldToken);
              await api.clearAuthToken();
              token = oldToken;
            }
          }
          
          if (token) {
            try {
              // Verify token and get user info
              await api.setAuthToken(token);
              const response = await api.get('/auth/me');
              const user = response.data.data || response.data;
              
              const userRole = user.role || user.kind || 'Student';
              
              // Check if role is allowed in this app variant
              if (allowedRoles) {
                const normalizedUserRole = userRole.toLowerCase().replace(/\s+/g, '');
                const isRoleAllowed = allowedRoles.some(
                  (allowedRole) => allowedRole.toLowerCase().replace(/\s+/g, '') === normalizedUserRole
                );
                
                if (!isRoleAllowed) {
                  // Role not allowed - clear auth state
                  await clearSecureToken();
                  await api.clearAuthToken();
                  set({ 
                    user: null, 
                    token: null, 
                    role: null,
                    isInitialized: true,
                    error: `Role ${userRole} is not permitted in this app`,
                  });
                  return;
                }
              }
              
              // For staff users in staff app, check if they have active hostel assignment
              if (user.kind === 'staff' && deviceName === 'staff-app') {
                const assignment = user.staff_assignment;
                
                if (!assignment || assignment.assignment_status !== 'active') {
                  // Staff user without active assignment - clear auth state
                  await clearSecureToken();
                  await api.clearAuthToken();
                  set({ 
                    user: null, 
                    token: null, 
                    role: null,
                    isInitialized: true,
                    error: 'You are not assigned to any hostel. Please contact MAP HMS administrator.',
                  });
                  return;
                }
              }
              
              set({ 
                user: user, 
                token: token,
                role: userRole,
                isInitialized: true,
              });
            } catch (error) {
              // Token invalid, clear it
              await clearSecureToken();
              await api.clearAuthToken();
              set({ 
                user: null, 
                token: null, 
                role: null,
                isInitialized: true,
              });
            }
          } else {
            set({ isInitialized: true });
          }
        } catch (error) {
          await clearSecureToken();
          await api.clearAuthToken();
          set({
            user: null,
            token: null,
            role: null,
          set({
            user: null,
            token: null,
            role: null,
            isInitialized: true,
          });
        }
      },
      clearError: () => set({ error: undefined }),
      setLoading: (loading: boolean) => set({ loading }),
        }),
        {
          name: storeName,
          storage: {
            getItem: async (name: string) => {
              // Token is stored securely, other data in AsyncStorage
              const token = await getSecureToken();
              const value = await AsyncStorage.getItem(name);
              const data = value ? JSON.parse(value) : {};
              
              // Merge token from SecureStorage
              if (token) {
                data.token = token;
              }
              
              return data;
            },
            setItem: async (name: string, value: any) => {
              // Store token separately in SecureStorage
              if (value.token) {
                await storeSecureToken(value.token);
                // Don't store token in AsyncStorage
                const { token, ...rest } = value;
                await AsyncStorage.setItem(name, JSON.stringify(rest));
              } else {
                await AsyncStorage.setItem(name, JSON.stringify(value));
              }
            },
            removeItem: async (name: string) => {
              await clearSecureToken();
              await AsyncStorage.removeItem(name);
            },
          },
          partialize: (state) => ({
            user: state.user,
            token: state.token, // This will be stored in SecureStorage via custom storage above
            role: state.role,
          }),
        }
      ),
      {
        name: `${storeName}-devtools`,
      }
    )
  );
};

// Default auth store (backwards compatible)
export const useAuthStore = createAuthStore();

// Student app auth store
export const useStudentAuthStore = createAuthStore(['Student'], 'student-app', 'student-auth-storage');

// Staff app auth store
export const useStaffAuthStore = createAuthStore(
  [
    'Warden',
    'Guard',
    'SecurityGuard',
    'HKSupervisor',
    'RMSupervisor',
    'Supervisor',
    'LaundryManager',
    'SportsManager',
    'CampusManager',
    'Rector',
    'SuperAdmin',
    'Admin',
  ],
  'staff-app',
  'staff-auth-storage'
);
