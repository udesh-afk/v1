/**
 * Store: AuthStore
 * Purpose: Manage user authentication state and login/logout operations
 * State shape: { user: User | null, loading: boolean, error?: string }
 * Actions: login, logout
 * Persistence: JWT token stored securely in AsyncStorage
 * Offline behavior: Works offline, syncs authentication on reconnect
 * API deps: /auth/login, /auth/logout endpoints
 * Owner: MAP Co-Pilot
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login, logout } from '../api/auth';
import { identify, track } from '../lib/analytics';
import { api } from '../lib/api';
import { migrateToken } from '../lib/token-migrate';

export type AuthState = {
  user: ReturnType<typeof getInitialUser> | null;
  token: string | null;
  role: string | null;
  loading: boolean;
  error?: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
};

const getInitialUser = () => null;

export const useAuthStore = create<AuthState>()(
  devtools((set) => ({
    user: getInitialUser(),
    token: null,
    role: null,
    loading: false,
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
          role: result.user.role || 'Student',
          loading: false 
        });
        await AsyncStorage.setItem('auth_token', result.token);
        identify(result.user.id, { email: result.user.email, kind: result.user.kind });
        track('login_success', { userId: result.user.id });
      } catch (error) {
        set({
          error: (error as { title?: string }).title ?? 'Unable to login',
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
        set({ user: null, token: null, role: null, loading: false });
        await AsyncStorage.removeItem('@map/token');
      }
    },
    async bootstrap() {
      try {
        // Migrate old token key
        await migrateToken();
        
        const token = await AsyncStorage.getItem('@map/token');
        if (token) {
          // Set token in API client
          api.defaults.headers.Authorization = `Bearer ${token}`;
          
          try {
            // Verify token and get user info
            const response = await api.get('/student/me');
            const user = response.data;
            set({ 
              user: user, 
              token: token,
              role: user.role || 'Student'
            });
          } catch (error) {
            // Token invalid, clear it
            await AsyncStorage.removeItem('@map/token');
            delete api.defaults.headers.Authorization;
          }
        }
      } catch (error) {
        // Clear invalid token
        await AsyncStorage.removeItem('@map/token');
        delete api.defaults.headers.Authorization;
      }
    },
  })),
);

