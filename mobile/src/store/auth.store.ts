import { create } from 'zustand';
import { User, AuthResponse, OTPResponse } from '../types';
import { apiService } from '../services/api.service';
import { StorageService } from '../services/storage.service';
import { APP_CONFIG, isStudentApp } from '../config/app.config';
import { featureFlagsService, TenantFeatureFlags } from '../services/feature-flags.service';
import { tenantService, Tenant } from '../services/tenant.service';

const TEST_AUTH_OVERRIDES: Record<string, {
  token: string;
  user: User;
  tenant?: Tenant;
  featureFlags?: TenantFeatureFlags;
}> = {
  // Staff app demo login → actual Campus Manager on St. Xavier's tenant (production sample data)
  '8888888888': {
    token: '4|GL8VbQFlg4Um0AHIXDmeQTcricnxYxEpaz0XSbsZ21325886',
    user: {
      id: 27,
      name: 'John Stxaviers',
      phone: '+919876543677',
      email: 'cm1@stxaviers.edu',
      role: 'campus_manager',
      tenant_id: '49d4892b-99ca-415e-9dc2-926952848ecb',
    },
    tenant: {
      id: '49d4892b-99ca-415e-9dc2-926952848ecb',
      code: 'STXAV',
      name: "St. Xavier's College of Engineering",
      domain: 'stxaviers.mapservices.in',
      apiUrl: 'https://stxaviers.mapservices.in/v1',
    },
  },
};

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
  validateRoleScoping: (user: User) => { valid: boolean; error?: string };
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
      const response = await apiService.post<OTPResponse>(
        APP_CONFIG.ENDPOINTS.SEND_OTP,
        { phone }
      );
      set({ isLoading: false });
      return response;
    } catch (error: any) {
      // User-friendly error messages
      let errorMessage = error.response?.data?.message || 'Failed to send OTP';
      
      if (error.response?.status === 429) {
        errorMessage = 'Too many OTP requests. Please wait a moment before requesting again.';
      } else if (error.response?.status === 422) {
        errorMessage = 'Invalid phone number. Please check and try again.';
      } else if (error.response?.status === 404) {
        errorMessage = 'Phone number not found. Please contact your administrator.';
      }
      
      set({ isLoading: false, error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  verifyOTP: async (phone: string, otp: string) => {
    set({ isLoading: true, error: null, roleValidation: { mismatch: false, expected: get().roleValidation.expected, actual: null } });
    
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

    const isStudentTest = phone === '9999999999';
    const isStaffTest = STAFF_TEST_ROLES[phone];
    const override = TEST_AUTH_OVERRIDES[phone];

    if ((isStudentTest || isStaffTest) && otp === '123456') {
      if (override) {
        if (!get().validateRole(override.user)) {
          set({
            isLoading: false,
            roleValidation: {
              mismatch: true,
              expected: isStudentApp() ? 'student' : 'staff',
              actual: override.user.role,
            },
          });
          throw new Error('ROLE_MISMATCH');
        }

        StorageService.set(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, override.token);
        StorageService.setObject(APP_CONFIG.STORAGE_KEYS.USER_DATA, override.user);
        StorageService.set(APP_CONFIG.STORAGE_KEYS.USER_ROLE, override.user.role);
        StorageService.set(APP_CONFIG.STORAGE_KEYS.PHONE_NUMBER, phone);

        if (override.tenant) {
          tenantService.setSelectedTenant(override.tenant);
          apiService.updateBaseUrl();
          set({ selectedTenant: override.tenant });
        }

        set({
          user: override.user,
          token: override.token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
          featureFlags: override.featureFlags ?? null,
        });

        // Load feature flags from API (will use override token)
        get().loadFeatureFlags();
        return;
      }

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
      const roleKey = STAFF_TEST_ROLES[phone];
      if (roleKey) {
        userRole = roleMap[roleKey] || 'campus_manager';
      } else if (phone === '8888888890') {
        // Special case: 8888888890 can be either Rector or Warden
        // Default to warden as per TEST_CREDENTIALS.md
        userRole = 'warden';
      }

      const mockUser: User = {
        id: 1,
        name: isStudentTest ? 'Test Student' : displayNameMap[roleKey || ''] || 'Test Staff',
        phone: phone,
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

        // Validate role scoping (Campus Manager tenant-wide, others hostel-scoped)
        const scopingValidation = get().validateRoleScoping(user);
        if (!scopingValidation.valid) {
          set({
            isLoading: false,
            error: scopingValidation.error || 'Role assignment error',
          });
          throw new Error(scopingValidation.error || 'SCOPING_ERROR');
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
      if (error.message === 'SCOPING_ERROR') {
        throw error;
      }
      
      // User-friendly error messages
      let errorMessage = error.response?.data?.message || error.message || 'Failed to verify OTP';
      
      // Map common API errors to user-friendly messages
      if (error.response?.status === 422) {
        errorMessage = 'Invalid OTP. Please check and try again.';
      } else if (error.response?.status === 429) {
        errorMessage = 'Too many attempts. Please wait a moment and try again.';
      } else if (error.response?.status === 401) {
        errorMessage = 'OTP expired or invalid. Please request a new OTP.';
      } else if (error.message?.includes('hostel') || error.message?.includes('assignment')) {
        errorMessage = 'Your account is not assigned to a hostel. Please contact your administrator.';
      }
      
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

  validateRoleScoping: (user: User) => {
    // Skip validation for students
    if (user.role === 'student') {
      return { valid: true };
    }

    // Campus Manager is tenant-wide (no hostel_id required)
    if (user.role === 'campus_manager') {
      if (!user.tenant_id) {
        return {
          valid: false,
          error: 'Campus Manager account is not assigned to a tenant. Please contact your administrator.',
        };
      }
      return { valid: true };
    }

    // All other staff roles require hostel assignment
    const hostelScopedRoles = [
      'rector',
      'warden',
      'guard',
      'hk_supervisor',
      'rm_supervisor',
      'laundry_manager',
      'sports_manager',
    ];

    if (hostelScopedRoles.includes(user.role)) {
      if (!user.tenant_id) {
        return {
          valid: false,
          error: 'Your account is not assigned to a tenant. Please contact your administrator.',
        };
      }
      if (!user.hostel_id) {
        return {
          valid: false,
          error: `Your ${user.role.replace('_', ' ')} account is not assigned to a hostel. Please contact your administrator.`,
        };
      }
      return { valid: true };
    }

    // College Management and other web-only roles may not have hostel_id
    // Allow them to proceed
    return { valid: true };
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
      id: '1',
      code: 'DEMO',
      name: 'Demo College',
      domain: 'demo-college',
      apiUrl: 'http://10.0.2.2:8000/v1'  // Android emulator localhost
    };
    set({ selectedTenant: defaultTenant });
    return defaultTenant;
  },

  clearSelectedTenant: () => {
    tenantService.clearSelectedTenant();
    set({ selectedTenant: null });
  },
}));

