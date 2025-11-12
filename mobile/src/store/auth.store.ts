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
      const errorMessage = error.response?.data?.message || 'Failed to send OTP';
      set({ isLoading: false, error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  verifyOTP: async (phone: string, otp: string) => {
    set({ isLoading: true, error: null, roleValidation: { mismatch: false, expected: get().roleValidation.expected, actual: null } });
    
    // Normalize phone number (remove + and spaces, get last 10 digits)
    const phoneDigits = phone.replace(/\D/g, '').slice(-10);
    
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

    // KTC Student phone numbers (last 10 digits)
    const KTC_STUDENT_PHONES = [
      '9876543210', // Rajesh Kumar
      '9876543211', // Priya Sharma
      '9876543212', // Amit Patel
      '9876543213', // Sneha Reddy
      '9876543214', // Vikram Singh
      '9876543215', // Anjali Mehta
      '9876543216', // Rahul Verma
      '9876543217', // Kavya Nair
      '9876543218', // Arjun Desai
      '9876543219', // Divya Joshi
      '9900111001', // Pranav Kulkarni
      '9900111002', // Aditi Menon
      '9900111003', // Rahul Verma (duplicate name)
    ];

    // Map KTC student phone numbers to names
    const ktcStudentNames: Record<string, string> = {
      '9876543210': 'Rajesh Kumar',
      '9876543211': 'Priya Sharma',
      '9876543212': 'Amit Patel',
      '9876543213': 'Sneha Reddy',
      '9876543214': 'Vikram Singh',
      '9876543215': 'Anjali Mehta',
      '9876543216': 'Rahul Verma',
      '9876543217': 'Kavya Nair',
      '9876543218': 'Arjun Desai',
      '9876543219': 'Divya Joshi',
      '9900111001': 'Pranav Kulkarni',
      '9900111002': 'Aditi Menon',
      '9900111003': 'Rahul Verma',
    };

    const isStudentTest = phone === '9999999999' || phoneDigits === '9999999999' || KTC_STUDENT_PHONES.includes(phoneDigits);
    const isStaffTest = STAFF_TEST_ROLES[phone] || STAFF_TEST_ROLES[phoneDigits];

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
      const roleKey = STAFF_TEST_ROLES[phone] || STAFF_TEST_ROLES[phoneDigits];
      if (roleKey) {
        userRole = roleMap[roleKey] || 'campus_manager';
      } else if (phone === '8888888890' || phoneDigits === '8888888890') {
        // Special case: 8888888890 can be either Rector or Warden
        // Default to warden as per TEST_CREDENTIALS.md
        userRole = 'warden';
      }

      // Get student name if it's a KTC student
      let studentName = 'Test Student';
      if (isStudentTest && ktcStudentNames[phoneDigits]) {
        studentName = ktcStudentNames[phoneDigits];
      }

      const mockUser: User = {
        id: 1,
        name: isStudentTest ? studentName : displayNameMap[roleKey || ''] || 'Test Staff',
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

      // Backend returns { data: { token, user } } not { success: true, data: { token, user } }
      if (response.data) {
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
        // Backend returns errors in 'errors' array format, not 'message'
        const errorMessage = (response as any).errors?.[0]?.detail || 
                           (response as any).errors?.[0]?.title || 
                           (response as any).message || 
                           'Invalid OTP';
        throw new Error(errorMessage);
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

