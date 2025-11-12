import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { APP_CONFIG } from '../config/app.config';
import { StorageService } from './storage.service';
import { tenantService } from './tenant.service';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    // Initialize with fallback to CENTRAL_API_URL if no tenant selected
    const initialBaseURL = tenantService.getCurrentApiUrl() || APP_CONFIG.CENTRAL_API_URL;
    this.client = axios.create({
      baseURL: initialBaseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    if (__DEV__) {
      console.log('[API Service] Initialized with base URL:', initialBaseURL);
    }

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
          if (__DEV__) {
            console.log('[API Service] Adding Authorization header:', {
              url: config.url,
              hasToken: !!token,
              tokenPreview: token.substring(0, 20) + '...',
            });
          }
        } else if (__DEV__) {
          console.warn('[API Service] No token available for request:', {
            url: config.url,
            method: config.method,
          });
        }
        
        // Add X-Tenant-Code header for mobile API requests
        const selectedTenant = tenantService.getSelectedTenant();
        if (selectedTenant && config.headers) {
          config.headers['X-Tenant-Code'] = selectedTenant.code;
          if (__DEV__) {
            console.log('[API Service] Adding X-Tenant-Code header:', {
              url: config.url,
              method: config.method,
              tenantCode: selectedTenant.code,
              baseURL: config.baseURL,
              hasAuth: !!token,
            });
          }
        } else if (__DEV__) {
          console.warn('[API Service] No tenant selected for request:', {
            url: config.url,
            method: config.method,
            baseURL: config.baseURL,
            hasAuth: !!token,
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
        // Enhanced error logging in development
        if (__DEV__) {
          const selectedTenant = tenantService.getSelectedTenant();
          const errorInfo: any = {
            url: error.config?.url,
            method: error.config?.method,
            baseURL: error.config?.baseURL,
            tenantCode: selectedTenant?.code,
          };
          
          if (error.response) {
            // Server responded with error
            errorInfo.status = error.response.status;
            errorInfo.statusText = error.response.statusText;
            errorInfo.data = error.response.data;
          } else {
            // Network error (no response)
            errorInfo.errorType = 'Network Error';
            errorInfo.message = error.message;
            errorInfo.code = error.code;
            if (error.code === 'ECONNABORTED') {
              errorInfo.details = 'Request timeout - server did not respond in time';
            } else if (error.code === 'ERR_NETWORK') {
              errorInfo.details = 'Network connection failed - check internet connection';
            } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
              errorInfo.details = 'Cannot reach server - check API URL and network';
            }
          }
          
          console.error('[API Service] Request failed:', errorInfo);
        }
        
        if (error.response?.status === 401) {
          // Token expired or invalid - clear storage and redirect to login
          StorageService.clear();
        }
        return Promise.reject(error);
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, config);
    return response.data;
  }

  /**
   * Update the base URL when tenant changes
   */
  updateBaseUrl(): void {
    const newBaseURL = tenantService.getCurrentApiUrl() || APP_CONFIG.CENTRAL_API_URL;
    this.client.defaults.baseURL = newBaseURL;
    if (__DEV__) {
      console.log('[API Service] Base URL updated to:', newBaseURL);
    }
  }

  /**
   * Get the current base URL (for debugging)
   */
  getBaseUrl(): string {
    return this.client.defaults.baseURL || 'not set';
  }

  /**
   * Test API connectivity
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/healthz', { timeout: 5000 });
      return true;
    } catch (error) {
      if (__DEV__) {
        console.error('[API Service] Connection test failed:', error);
      }
      return false;
    }
  }
}

export const apiService = new ApiService();

