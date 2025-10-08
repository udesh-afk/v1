/**
 * Store: AuthStore
 * Purpose: Manage user authentication state and login/logout operations
 * State shape: { user: User | null, loading: boolean, error?: string }
 * Actions: login, logout, bootstrap
 * Persistence: JWT token stored securely in AsyncStorage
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
import { SecureStorage } from '../lib/secure-storage';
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

export const useAuthStore = create<AuthState>()(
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
          device_name: 'mobile-app',
        });
        
        set({ 
          user: result.user, 
          token: result.token,
          role: result.user.role || result.user.kind || 'Student',
          loading: false,
          isInitialized: true,
        });
        
        await SecureStorage.setToken(result.token);
        await api.setAuthToken(result.token);
        identify(result.user.id, { email: result.user.email, kind: result.user.kind });
        track('login_success', { userId: result.user.id });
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
          device_name: 'mobile-app',
        });
        
        set({ 
          loading: false,
          otpSent: true,
          otpPhone: phone,
          devOtp: result.otp || null, // For development testing
        });
        
        track('otp_sent', { phone });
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
          device_name: 'mobile-app',
        });
        
        set({ 
          user: result.user, 
          token: result.token,
          role: result.user.role || result.user.kind || 'Student',
          loading: false,
          isInitialized: true,
          otpSent: false,
          otpPhone: null,
          devOtp: null,
        });
        
        await SecureStorage.setToken(result.token);
        await api.setAuthToken(result.token);
        identify(result.user.id, { phone: result.user.phone, kind: result.user.kind });
        track('otp_login_success', { userId: result.user.id });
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
        track('logout');
      } finally {
        set({ 
          user: null, 
          token: null, 
          role: null, 
          loading: false,
          isInitialized: true,
        });
        await SecureStorage.removeToken();
        await api.clearAuthToken();
      }
    },
    async bootstrap() {
      try {
        // Try secure storage first
        let token = await SecureStorage.getToken();
        
        // Migrate from old storage if needed
        if (!token) {
          const oldToken = await api.getAuthToken();
          if (oldToken) {
            await SecureStorage.setToken(oldToken);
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
            
            set({ 
              user: user, 
              token: token,
              role: user.role || user.kind || 'Student',
              isInitialized: true,
            });
          } catch (error) {
            // Token invalid, clear it
            await SecureStorage.removeToken();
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
        await SecureStorage.removeToken();
        await api.clearAuthToken();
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
        name: 'auth-storage',
        storage: {
          getItem: async (name: string) => {
            // Token is stored securely, other data in AsyncStorage
            const token = await SecureStorage.getToken();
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
              await SecureStorage.setToken(value.token);
              // Don't store token in AsyncStorage
              const { token, ...rest } = value;
              await AsyncStorage.setItem(name, JSON.stringify(rest));
            } else {
              await AsyncStorage.setItem(name, JSON.stringify(value));
            }
          },
          removeItem: async (name: string) => {
            await SecureStorage.removeToken();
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
      name: 'auth-store',
    }
  )
);

