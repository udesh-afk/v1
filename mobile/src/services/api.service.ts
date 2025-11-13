import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { APP_CONFIG } from '../config/app.config';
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
    const newUrl = tenantService.getCurrentApiUrl();
    this.client.defaults.baseURL = newUrl;
    
    // Log URL update for debugging
    if (__DEV__) {
      console.log('[API Service] Base URL updated to:', newUrl);
    }
  }
}

export const apiService = new ApiService();

