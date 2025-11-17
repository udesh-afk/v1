import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { APP_CONFIG, isStaffApp } from '../config/app.config';
import { StorageService } from './storage.service';
import { tenantService } from './tenant.service';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    // Always use the current API URL (will be updated when tenant changes)
    const initialUrl = tenantService.getCurrentApiUrl();
    
    this.client = axios.create({
      baseURL: initialUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });
    
    // Log initial base URL for debugging
    if (__DEV__) {
      console.log('[API Service] Initialized with baseURL:', initialUrl);
      if (APP_CONFIG.FRONTEND_ONLY_MODE) {
        console.log('[API Service] ⚠️  FRONTEND_ONLY_MODE enabled - All API calls will return mock data');
      }
    }

    // Request interceptor to add auth token and tenant code
    this.client.interceptors.request.use(
      (config) => {
        const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        
        // Add tenant code header (required for mobile routes)
        const selectedTenant = tenantService.getSelectedTenant();
        if (selectedTenant && config.headers) {
          config.headers['X-Tenant-Code'] = selectedTenant.code;
        } else if (config.headers && config.url?.includes('/mobile/')) {
          // Log warning if mobile route is called without tenant
          console.warn('[API] Mobile route called without tenant:', config.url);
        }
        
        // Log API request for debugging
        if (__DEV__) {
          console.log('[API Request]', {
            method: config.method?.toUpperCase(),
            url: `${config.baseURL}${config.url}`,
            tenant: selectedTenant?.code || 'none',
            hasToken: !!token,
          });
        }
        
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        // Log API errors for debugging
        if (__DEV__) {
          console.error('[API Error]', {
            url: error.config?.url,
            baseURL: error.config?.baseURL,
            status: error.response?.status,
            message: error.response?.data?.message || error.message,
            data: error.response?.data,
          });
        }
        
        if (error.response?.status === 401) {
          // Token expired or invalid - clear storage and redirect to login
          // But don't clear if in test mode (test tokens start with "test-token-")
          const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
          const isTestMode = token && token.startsWith('test-token-');
          if (!isTestMode) {
            StorageService.clear();
          }
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Generate mock response for frontend-only mode
   */
  private getMockResponse<T>(url: string, method: string, data?: any): T {
    if (__DEV__) {
      console.log(`[API Mock] ${method.toUpperCase()} ${url}`, data ? { data } : '');
    }

    // Handle authentication endpoints
    if (url.includes('/send-otp')) {
      return {
        success: true,
        message: 'OTP sent successfully (Frontend-only mode)',
      } as T;
    }

    if (url.includes('/verify-otp')) {
      const phone = data?.phone || '0000000000';
      
      // Generate a mock user based on phone number and app variant
      // For staff app, default to sports_manager role
      const defaultRole = isStaffApp() ? 'sports_manager' : 'student';
      
      const mockUser = {
        id: parseInt(phone.slice(-4)) || 1,
        name: `Test User ${phone.slice(-4)}`,
        phone: phone,
        email: `user${phone.slice(-4)}@test.com`,
        role: defaultRole,
        tenant_id: '1',
        student_uid: `SM-${phone.slice(-4)}`,
        hostel_name: 'Gandhi Hostel',
      };

      return {
        success: true,
        message: 'Login successful (Frontend-only mode)',
        data: {
          token: `mock-token-${Date.now()}`,
          user: mockUser,
        },
      } as T;
    }

    // Handle profile/me endpoint
    if (url.includes('/me') || url.includes('/profile')) {
      const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      const storedUser = StorageService.getObject(APP_CONFIG.STORAGE_KEYS.USER_DATA);
      
      if (storedUser) {
        return storedUser as T;
      }
      
      return {
        id: 1,
        name: 'Test User',
        phone: '0000000000',
        email: 'test@test.com',
        role: 'sports_manager',
      } as T;
    }

    // Return empty object or array based on common patterns
    if (url.includes('/dashboard')) {
      return {} as T;
    }
    if (url.includes('/list') || url.includes('/all') || url.includes('/entries')) {
      return [] as T;
    }
    
    // Default mock response
    return { success: true, message: 'Mock response (Frontend-only mode)' } as T;
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    if (APP_CONFIG.FRONTEND_ONLY_MODE) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      return this.getMockResponse<T>(url, 'GET');
    }
    const response: AxiosResponse<T> = await this.client.get(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    if (APP_CONFIG.FRONTEND_ONLY_MODE) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      return this.getMockResponse<T>(url, 'POST', data);
    }
    const response: AxiosResponse<T> = await this.client.post(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    if (APP_CONFIG.FRONTEND_ONLY_MODE) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      return this.getMockResponse<T>(url, 'PUT', data);
    }
    const response: AxiosResponse<T> = await this.client.put(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    if (APP_CONFIG.FRONTEND_ONLY_MODE) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      return this.getMockResponse<T>(url, 'DELETE');
    }
    const response: AxiosResponse<T> = await this.client.delete(url, config);
    return response.data;
  }

  /**
   * Update the base URL when tenant changes
   */
  updateBaseUrl(): void {
    const newUrl = tenantService.getCurrentApiUrl();
    this.client.defaults.baseURL = newUrl;
    
    // Log URL update for debugging
    if (__DEV__) {
      console.log('[API Service] Base URL updated to:', newUrl);
    }
  }
}

export const apiService = new ApiService();

