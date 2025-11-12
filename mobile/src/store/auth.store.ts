import { create } from 'zustand';
import { User, AuthResponse, OTPResponse } from '../types';
import { apiService } from '../services/api.service';
import { StorageService } from '../services/storage.service';
import { APP_CONFIG, isStudentApp } from '../config/app.config';
import { featureFlagsService, TenantFeatureFlags } from '../services/feature-flags.service';
import { tenantService, Tenant } from '../services/tenant.service';
import { normalizePhone } from '../utils/validation';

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
  setDefaultTestTenant: () => Tenant;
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
      // Normalize phone number to backend format (+911234567891)
      const normalizedPhone = normalizePhone(phone);
      const response = await apiService.post<OTPResponse>(
        APP_CONFIG.ENDPOINTS.SEND_OTP,
        { phone: normalizedPhone }
      );
      set({ isLoading: false });
      return response;
    } catch (error: any) {
      // Handle different error response formats
      let errorMessage = 'Failed to send OTP';
      if (error.response?.data) {
        // Check for backend cache errors
        if (error.response.data.message && error.response.data.message.includes('cache store does not support tagging')) {
          errorMessage = 'Server configuration error. Please contact support.';
        } else if (error.response.data.errors?.detail) {
          errorMessage = error.response.data.errors.detail;
        } else if (error.response.data.errors?.title) {
          errorMessage = error.response.data.errors.title;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      set({ isLoading: false, error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  verifyOTP: async (phone: string, otp: string) => {
    set({ isLoading: true, error: null, roleValidation: { mismatch: false, expected: get().roleValidation.expected, actual: null } });
    
    // Normalize phone number first
    const normalizedPhone = normalizePhone(phone);
    // Extract last 10 digits for test comparison (handles both normalized and non-normalized formats)
    const phoneDigits = phone.replace(/\D/g, '').slice(-10);
    const normalizedPhoneDigits = normalizedPhone.replace(/\D/g, '').slice(-10);
    
    // Test mode - bypass for specific credentials
    // Match TEST_CREDENTIALS.md: https://github.com/paragmasteh/mapmars/blob/main/mobile/TEST_CREDENTIALS.md
    const STAFF_TEST_ROLES: Record<string, string> = {
      '8888888888': 'campus_manager', // Campus Manager
      '8888888890': 'warden', // Warden (also used for Rector - see TEST_CREDENTIALS.md)
      '8888888891': 'guard', // Security Guard
      '8888888892': 'hk_supervisor', // HK Supervisor
      '8888888893': 'rm_supervisor', // RM Supervisor
      '8888888896': 'laundry_manager', // Laundry Manager
      '8888888897': 'sports_manager', // Sports Manager
    };

    const isStudentTest = phoneDigits === '9876543211' || normalizedPhoneDigits === '9876543211';
    const isStaffTest = STAFF_TEST_ROLES[phoneDigits] || STAFF_TEST_ROLES[normalizedPhoneDigits];

    if ((isStudentTest || isStaffTest) && otp === '123456') {
      const roleMap: Record<string, string> = {
        'campus_manager': 'campus_manager',
        'rector': 'rector',
        'warden': 'warden',
        'guard': 'guard',
        'hk_supervisor': 'hk_supervisor',
        'rm_supervisor': 'rm_supervisor',
        'laundry_manager': 'laundry_manager',
        'sports_manager': 'sports_manager',
      };

      const displayNameMap: Record<string, string> = {
        'campus_manager': 'Campus Manager',
        'rector': 'Rector',
        'warden': 'Warden',
        'guard': 'Security Guard',
        'hk_supervisor': 'HK Supervisor',
        'rm_supervisor': 'RM Supervisor',
        'laundry_manager': 'Laundry Manager',
        'sports_manager': 'Sports Manager',
      };

      // Map phone to role - handle special cases
      let userRole = 'campus_manager';
      const roleKey = STAFF_TEST_ROLES[phoneDigits] || STAFF_TEST_ROLES[normalizedPhoneDigits];
      if (roleKey) {
        userRole = roleMap[roleKey] || 'campus_manager';
      } else if (phoneDigits === '8888888890' || normalizedPhoneDigits === '8888888890') {
        // Special case: 8888888890 can be either Rector or Warden
        // Default to warden as per TEST_CREDENTIALS.md
        userRole = 'warden';
      }

      const mockUser: User = {
        id: 1,
        name: isStudentTest ? 'Test Student' : displayNameMap[roleKey || ''] || 'Test Staff',
        phone: normalizedPhone,
        email: isStudentTest ? 'student@test.com' : 'staff@test.com',
        role: isStudentTest ? 'student' : userRole,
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
      StorageService.set(APP_CONFIG.STORAGE_KEYS.PHONE_NUMBER, normalizedPhone);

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
      // Normalize phone number to backend format (+911234567891)
      const normalizedPhone = normalizePhone(phone);
      const response = await apiService.post<AuthResponse | any>(
        APP_CONFIG.ENDPOINTS.VERIFY_OTP,
        {
          phone: normalizedPhone,
          otp,
          device_name: isStudentApp() ? 'student-app' : 'staff-app',
        }
      );

      // Handle different response structures:
      // 1. { success: true, data: { token, user } }
      // 2. { token, user } (direct)
      // 3. { data: { token, user } }
      let token: string | null = null;
      let user: User | null = null;

      if (response.success && response.data) {
        // Structure: { success: true, data: { token, user } }
        token = response.data.token;
        user = response.data.user;
      } else if ((response as any).token) {
        // Structure: { token, user } (direct)
        token = (response as any).token;
        user = (response as any).user;
      } else if ((response as any).data) {
        // Structure: { data: { token, user } }
        token = (response as any).data.token;
        user = (response as any).data.user;
      }

      if (!token || !user) {
        console.error('[Auth Store] Invalid verifyOTP response structure:', response);
        throw new Error('Invalid response format from server');
      }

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
      StorageService.set(APP_CONFIG.STORAGE_KEYS.PHONE_NUMBER, normalizedPhone);

      // Update auth store state
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      // Ensure API service base URL is updated after login
      apiService.updateBaseUrl();

      // Load feature flags after successful login
      get().loadFeatureFlags();

      if (__DEV__) {
        console.log('[Auth Store] OTP verified successfully:', {
          user: user.name,
          phone: user.phone,
          role: user.role,
          tokenPreview: token.substring(0, 20) + '...',
        });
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
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API error:', error);
    } finally {
      // Clear storage and state
      StorageService.clear();
      // Clear selected tenant
      tenantService.clearSelectedTenant();
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        selectedTenant: null,
        featureFlags: null,
        roleValidation: {
          mismatch: false,
          expected: isStudentApp() ? 'student' : 'staff',
          actual: null,
        },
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
  
  // Helper to set default tenant for testing
  setDefaultTestTenant: () => {
    const defaultTenant: Tenant = {
      id: '7426ab14-f215-4d9e-b4e8-ed615fe54ac0',
      code: 'DEMO-COLLEGE',
      name: 'Demo College Hostel',
      domain: 'demo-college.yourapp.com',
      apiUrl: APP_CONFIG.CENTRAL_API_URL  // Use production API URL
    };
    tenantService.setSelectedTenant(defaultTenant);
    apiService.updateBaseUrl();
    set({ selectedTenant: defaultTenant });
    return defaultTenant;
  },

  clearSelectedTenant: () => {
    tenantService.clearSelectedTenant();
    set({ selectedTenant: null });
  },
}));

