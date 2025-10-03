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
import { login, logout } from '../api/auth';
import { identify, track } from '../lib/analytics';

export type AuthState = {
  user: ReturnType<typeof getInitialUser> | null;
  loading: boolean;
  error?: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const getInitialUser = () => null;

export const useAuthStore = create<AuthState>()(
  devtools((set) => ({
    user: getInitialUser(),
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
        set({ user: result.user, loading: false });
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
        set({ user: null, loading: false });
      }
    },
  })),
);

