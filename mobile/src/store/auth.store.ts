import { create } from 'zustand';
import { User, AuthResponse, OTPResponse } from '../types';
import { apiService } from '../services/api.service';
import { StorageService } from '../services/storage.service';
import { APP_CONFIG, isStudentApp } from '../config/app.config';
import { featureFlagsService, TenantFeatureFlags } from '../services/feature-flags.service';
import { tenantService, Tenant } from '../services/tenant.service';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  selectedTenant: Tenant | null;
  roleValidation: {
    mismatch: boolean;
    expected: 'student' | 'staff';
    actual: string | null;
  };
  featureFlags: TenantFeatureFlags | null;

  // Actions
  sendOTP: (phone: string) => Promise<OTPResponse>;
  verifyOTP: (phone: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => void;
  clearError: () => void;
  validateRole: (user: User) => boolean;
  clearRoleValidation: () => void;
  loadFeatureFlags: () => Promise<void>;
  isFeatureEnabled: (feature: keyof TenantFeatureFlags) => boolean;
  setSelectedTenant: (tenant: Tenant) => void;
  clearSelectedTenant: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  selectedTenant: tenantService.getSelectedTenant(),
  roleValidation: {
    mismatch: false,
    expected: isStudentApp() ? 'student' : 'staff',
    actual: null,
  },
  featureFlags: null,

  sendOTP: async (phone: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.post<OTPResponse>(
        APP_CONFIG.ENDPOINTS.SEND_OTP,
        { phone }
      );
      set({ isLoading: false });
      return response;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to send OTP';
      set({ isLoading: false, error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  verifyOTP: async (phone: string, otp: string) => {
    set({ isLoading: true, error: null, roleValidation: { mismatch: false, expected: get().roleValidation.expected, actual: null } });
    
    // Test mode - bypass for specific credentials
    if ((phone === '9999999999' || phone === '8888888888' || phone === '9876543212') && otp === '123456') {
      let role: string;
      let name: string;
      let email: string;
      
      if (phone === '9999999999') {
        role = 'Student';
        name = 'Test Student';
        email = 'student@test.com';
      } else if (phone === '9876543212') {
        role = 'warden';
        name = 'Test Warden';
        email = 'warden@test.com';
      } else {
        role = 'Campus Manager';
        name = 'Test Staff';
        email = 'staff@test.com';
      }
      
      const mockUser: User = {
        id: '1',
        name: name,
        phone: phone,
        email: email,
        role: role,
        tenant_id: '1',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const mockToken = 'test-token-' + Date.now();
      
      if (!get().validateRole(mockUser)) {
        set({
          isLoading: false,
          roleValidation: {
            mismatch: true,
            expected: isStudentApp() ? 'student' : 'staff',
            actual: mockUser.role,
          },
        });
        throw new Error('ROLE_MISMATCH');
      }
      
      StorageService.set(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, mockToken);
      StorageService.setObject(APP_CONFIG.STORAGE_KEYS.USER_DATA, mockUser);
      StorageService.set(APP_CONFIG.STORAGE_KEYS.USER_ROLE, mockUser.role);
      StorageService.set(APP_CONFIG.STORAGE_KEYS.PHONE_NUMBER, phone);

      set({
        user: mockUser,
        token: mockToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      // Load mock feature flags for test mode
      set({ featureFlags: {
        addon_sports: true,
        addon_laundry: true,
        addon_security: true,
        payments_razorpay: false,
        sms_events: false,
      }});
      
      return;
    }
    
    try {
      const response = await apiService.post<AuthResponse>(
        APP_CONFIG.ENDPOINTS.VERIFY_OTP,
        {
          phone,
          otp,
          device_name: isStudentApp() ? 'student-app' : 'staff-app',
        }
      );

      if (response.success && response.data) {
        const { token, user } = response.data;

        if (!get().validateRole(user)) {
          set({
            isLoading: false,
            roleValidation: {
              mismatch: true,
              expected: isStudentApp() ? 'student' : 'staff',
              actual: user.role,
            },
          });
          throw new Error('ROLE_MISMATCH');
        }
        
        // Save to storage
        StorageService.set(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
        StorageService.setObject(APP_CONFIG.STORAGE_KEYS.USER_DATA, user);
        StorageService.set(APP_CONFIG.STORAGE_KEYS.USER_ROLE, user.role);
        StorageService.set(APP_CONFIG.STORAGE_KEYS.PHONE_NUMBER, phone);

            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            // Load feature flags after successful login
            get().loadFeatureFlags();
      } else {
        throw new Error(response.message || 'Invalid OTP');
      }
    } catch (error: any) {
      if (error.message === 'ROLE_MISMATCH') {
        throw error;
      }
      const errorMessage = error.response?.data?.message || error.message || 'Failed to verify OTP';
      set({ isLoading: false, error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await apiService.post(APP_CONFIG.ENDPOINTS.LOGOUT);
    } catch (error: any) {
      // Continue with logout even if API call fails
      // Only log network errors in development, not in production
      if (__DEV__) {
        // Silently handle network errors - logout works locally regardless
        const isNetworkError = error?.message?.includes('Network Error') || 
                               error?.code === 'NETWORK_ERROR' ||
                               !error?.response;
        if (!isNetworkError) {
          console.warn('Logout API error (non-network):', error);
        }
      }
    } finally {
      // Clear storage and state
      StorageService.clear();
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  loadStoredAuth: () => {
    const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    const user = StorageService.getObject<User>(APP_CONFIG.STORAGE_KEYS.USER_DATA);

    if (token && user) {
      if (!get().validateRole(user)) {
        set({
          roleValidation: {
            mismatch: true,
            expected: isStudentApp() ? 'student' : 'staff',
            actual: user.role,
          },
        });
        StorageService.clear();
        return;
      }

          set({
            token,
            user,
            isAuthenticated: true,
            roleValidation: {
              mismatch: false,
              expected: isStudentApp() ? 'student' : 'staff',
              actual: null,
            },
          });

          // Load feature flags on app startup
          get().loadFeatureFlags();
        }
      },

  clearError: () => set({ error: null }),

  validateRole: (user: User) => {
    const expectedVariant = isStudentApp() ? 'student' : 'staff';
    const userRole = user.role?.toLowerCase();
    const isStudentRole = userRole === 'student';

    if (expectedVariant === 'student') {
      return isStudentRole;
    }

    return !isStudentRole;
  },

  clearRoleValidation: () =>
    set({
      roleValidation: {
        mismatch: false,
        expected: isStudentApp() ? 'student' : 'staff',
        actual: null,
      },
    }),

  loadFeatureFlags: async () => {
    try {
      // Load from cache first
      const cachedFlags = featureFlagsService.loadFromCache();
      set({ featureFlags: cachedFlags });

      // Fetch fresh flags in background
      const freshFlags = await featureFlagsService.fetchFlags();
      set({ featureFlags: freshFlags });
    } catch (error) {
      console.error('Failed to load feature flags:', error);
      // Keep cached or default flags
    }
  },

  isFeatureEnabled: (feature: keyof TenantFeatureFlags) => {
    const flags = get().featureFlags;
    return flags ? flags[feature] : false;
  },

  setSelectedTenant: (tenant: Tenant) => {
    tenantService.setSelectedTenant(tenant);
    apiService.updateBaseUrl();
    set({ selectedTenant: tenant });
  },

  clearSelectedTenant: () => {
    tenantService.clearSelectedTenant();
    set({ selectedTenant: null });
  },
}));

