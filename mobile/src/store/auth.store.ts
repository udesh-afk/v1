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
    
    // Test mode - bypass API for test credentials
    const testPhoneNumbers = [
      '9999999999', '7777777777', '8888888888', 
      '1111111111', '2222222222', '3333333333', 
      '4444444444', '5555555555', '6666666666'
    ];
    
    if (testPhoneNumbers.includes(phone)) {
      // Mock OTP response for test mode
      set({ isLoading: false });
      return {
        message: 'OTP sent successfully (Test Mode)',
        success: true,
      } as OTPResponse;
    }
    
    try {
      const response = await apiService.post<OTPResponse>(
        APP_CONFIG.ENDPOINTS.SEND_OTP,
        { phone }
      );
      set({ isLoading: false });
      return response;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send OTP';
      set({ isLoading: false, error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  verifyOTP: async (phone: string, otp: string) => {
    set({ isLoading: true, error: null, roleValidation: { mismatch: false, expected: get().roleValidation.expected, actual: null } });
    
    // Test mode - bypass for specific credentials
    // All test credentials use OTP: 123456
    const testCredentials: Record<string, { name: string; email: string; role: string }> = {
      '9999999999': { name: 'Test Student', email: 'student@test.com', role: 'student' },
      '7777777777': { name: 'Amit Sharma', email: 'sports@test.com', role: 'sports_manager' },
      '8888888888': { name: 'Test Campus Manager', email: 'campus@test.com', role: 'campus_manager' },
      '1111111111': { name: 'Test Rector', email: 'rector@test.com', role: 'rector' },
      '2222222222': { name: 'Test Warden', email: 'warden@test.com', role: 'warden' },
      '3333333333': { name: 'Test Guard', email: 'guard@test.com', role: 'guard' },
      '4444444444': { name: 'Test HK Supervisor', email: 'hk@test.com', role: 'hk_supervisor' },
      '5555555555': { name: 'Test RM Supervisor', email: 'rm@test.com', role: 'rm_supervisor' },
      '6666666666': { name: 'Test Laundry Manager', email: 'laundry@test.com', role: 'laundry_manager' },
    };
    
    if (testCredentials[phone] && otp === '123456') {
      const testUser = testCredentials[phone];
      const mockUser: User = {
        id: 1,
        name: testUser.name,
        phone: phone,
        email: testUser.email,
        role: testUser.role as any,
        tenant_id: '1',
        student_uid: `SM-${phone.slice(-4)}`, // Use last 4 digits as unique_id
        hostel_name: phone === '7777777777' ? 'Gandhi Hostel' : phone === '8888888888' ? 'Nehru Hostel' : 'Tagore Hostel',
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
        sports_module_enabled: true,
        laundry_module_enabled: true,
        security_module_enabled: true,
        visitor_management_enabled: true,
        medical_module_enabled: false,
        emergency_contacts_enabled: true,
        sms_notifications_enabled: false,
        email_notifications_enabled: false,
        push_notifications_enabled: true,
        payment_integration_enabled: false,
        qr_gate_pass_enabled: true,
        biometric_attendance_enabled: false,
        hostel_transfer_enabled: false,
        bulk_import_enabled: false,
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

      // Handle both response formats:
      // 1. { data: { token, user } } - from API
      // 2. { success, message, data: { token, user } } - from mock
      let responseData: any;
      
      if ((response as any).data && (response as any).data.token) {
        // Format: { data: { token, user } }
        responseData = (response as any).data;
      } else if ((response as any).data && (response as any).data.data) {
        // Format: { data: { data: { token, user } } }
        responseData = (response as any).data.data;
      } else {
        // Try direct access
        responseData = response as any;
      }
      
      if (responseData && responseData.token && responseData.user) {
        const { token, user } = responseData;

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
        throw new Error((response as any).message || 'Invalid OTP or response format');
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

