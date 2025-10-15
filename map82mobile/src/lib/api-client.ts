/**
 * Standardized API Client for MAP HMS Mobile
 * 
 * Features:
 * - Single source of truth for API configuration
 * - Automatic token management with AsyncStorage
 * - Request/response interceptors for error handling
 * - RFC7807 compliant error responses
 * - Device UUID tracking
 * - Offline queue integration
 * - Request deduplication
 */

import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { getDeviceUuid } from '../utils/device';
import { getAuthToken as getSecureToken, setAuthToken as setSecureToken, clearAuthToken as clearSecureToken, migrateFromAsyncStorage } from './secure-storage';
import appConfig from '../../app.config.json';

// Constants
const LEGACY_TOKEN_KEY = '@map/token'; // For migration only
const REQUEST_ID_KEY = '@map/request_id';
const API_BASE = appConfig.API_BASE || 'http://localhost:8000/api/v1';
const REQUEST_TIMEOUT = 30000;
const RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000;

// Perform token migration on module load
migrateFromAsyncStorage(
  () => AsyncStorage.getItem(LEGACY_TOKEN_KEY),
  () => AsyncStorage.removeItem(LEGACY_TOKEN_KEY)
).catch(err => console.warn('[API Client] Token migration failed:', err));

// Types
export interface ApiError {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
  request_id?: string;
}

export interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: any;
  request_id?: string;
}

export interface RequestConfig extends AxiosRequestConfig {
  skipAuth?: boolean;
  skipRetry?: boolean;
  skipDeduplication?: boolean;
  retryAttempts?: number;
}

// Request deduplication cache
const pendingRequests = new Map<string, Promise<AxiosResponse>>();

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  async (config: RequestConfig) => {
    // Add request ID for tracking
    const requestId = await generateRequestId();
    config.headers['X-Request-ID'] = requestId;
    config.metadata = { requestId, startTime: Date.now() };

    // Add authentication token from secure storage
    if (!config.skipAuth) {
      const token = await getSecureToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Add device UUID
    const deviceUuid = getDeviceUuid();
    if (deviceUuid) {
      config.headers['X-Device-UUID'] = deviceUuid;
    }

    // Add user agent
    config.headers['User-Agent'] = `MAP-HMS-Mobile/${appConfig.version || '1.0.0'}`;

    // Add Host header for tenant resolution
    config.headers['Host'] = 'tensjp.localhost';

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log successful requests
    const duration = Date.now() - (response.config.metadata?.startTime || 0);
    console.log(`✅ API ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status} (${duration}ms)`);
    
    return response;
  },
  async (error: AxiosError) => {
    const config = error.config as RequestConfig;
    const requestId = config?.metadata?.requestId;
    
    // Log failed requests
    console.error(`❌ API ${config?.method?.toUpperCase()} ${config?.url} - ${error.response?.status || 'NETWORK_ERROR'}`);

    // Handle network errors
    if (!error.response) {
      const networkState = await NetInfo.fetch();
      if (!networkState.isConnected) {
        return Promise.reject(createNetworkError('No internet connection', requestId));
      }
      return Promise.reject(createNetworkError('Network request failed', requestId));
    }

    // Handle HTTP errors
    const { status, data } = error.response;
    
    // Handle 401 - Unauthorized
    if (status === 401) {
      await handleUnauthorized();
      return Promise.reject(createApiError('Authentication required', status, requestId, data));
    }

    // Handle 403 - Forbidden
    if (status === 403) {
      return Promise.reject(createApiError('Access denied', status, requestId, data));
    }

    // Handle 404 - Not Found
    if (status === 404) {
      return Promise.reject(createApiError('Resource not found', status, requestId, data));
    }

    // Handle 409 - Conflict
    if (status === 409) {
      return Promise.reject(createApiError('Resource conflict', status, requestId, data));
    }

    // Handle 422 - Validation Error
    if (status === 422) {
      return Promise.reject(createApiError('Validation failed', status, requestId, data));
    }

    // Handle 428 - Precondition Required (Step-up OTP)
    if (status === 428) {
      return Promise.reject(createApiError('Step-up authentication required', status, requestId, data));
    }

    // Handle 429 - Too Many Requests
    if (status === 429) {
      return Promise.reject(createApiError('Rate limit exceeded', status, requestId, data));
    }

    // Handle 500+ - Server Errors
    if (status >= 500) {
      return Promise.reject(createApiError('Server error', status, requestId, data));
    }

    // Generic error handling
    return Promise.reject(createApiError('Request failed', status, requestId, data));
  }
);

// Helper functions
async function generateRequestId(): Promise<string> {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `req_${timestamp}_${random}`;
}

async function handleUnauthorized(): Promise<void> {
  // Clear stored token from secure storage
  await clearSecureToken();
  
  // Clear any cached user data
  await AsyncStorage.multiRemove([
    '@map/user',
    '@map/role',
    '@map/campus',
    '@map/hostel'
  ]);
  
  // TODO: Trigger logout flow in auth store
  console.warn('Authentication token expired or invalid');
}

function createNetworkError(message: string, requestId?: string): ApiError {
  return {
    type: 'https://map-hms.dev/errors/network_error',
    title: message,
    status: 0,
    detail: 'Check your internet connection and try again',
    request_id: requestId,
  };
}

function createApiError(message: string, status: number, requestId?: string, data?: any): ApiError {
  return {
    type: data?.type || `https://map-hms.dev/errors/${status}`,
    title: data?.title || message,
    status,
    detail: data?.detail || message,
    instance: data?.instance,
    errors: data?.errors,
    request_id: requestId,
  };
}

// Request deduplication
function createRequestKey(config: RequestConfig): string {
  const { method = 'GET', url, params, data } = config;
  const key = `${method.toUpperCase()}:${url}:${JSON.stringify(params)}:${JSON.stringify(data)}`;
  return btoa(key).replace(/[^a-zA-Z0-9]/g, '');
}

// Retry logic
async function retryRequest(config: RequestConfig, attempt: number = 1): Promise<AxiosResponse> {
  if (attempt > (config.retryAttempts || RETRY_ATTEMPTS)) {
    throw new Error('Max retry attempts exceeded');
  }

  const delay = RETRY_DELAY * Math.pow(2, attempt - 1);
  await new Promise(resolve => setTimeout(resolve, delay));

  return apiClient.request(config);
}

// Main API client methods
export const api = {
  // GET request
  async get<T = any>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'GET', url });
  },

  // POST request
  async post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'POST', url, data });
  },

  // PUT request
  async put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'PUT', url, data });
  },

  // PATCH request
  async patch<T = any>(url: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'PATCH', url, data });
  },

  // DELETE request
  async delete<T = any>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>({ ...config, method: 'DELETE', url });
  },

  // Generic request method with retry and deduplication
  async request<T = any>(config: RequestConfig): Promise<ApiResponse<T>> {
    // Request deduplication
    if (!config.skipDeduplication && config.method === 'GET') {
      const requestKey = createRequestKey(config);
      if (pendingRequests.has(requestKey)) {
        return pendingRequests.get(requestKey)!;
      }
      
      const requestPromise = this.makeRequest<T>(config);
      pendingRequests.set(requestKey, requestPromise);
      
      try {
        const response = await requestPromise;
        return response;
      } finally {
        pendingRequests.delete(requestKey);
      }
    }

    return this.makeRequest<T>(config);
  },

  // Make actual request with retry logic
  async makeRequest<T = any>(config: RequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.request<T>(config);
      return {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        request_id: response.config.metadata?.requestId,
      };
    } catch (error) {
      // Retry logic for network errors
      if (!config.skipRetry && axios.isAxiosError(error) && !error.response) {
        const attempt = (config.metadata?.retryAttempt || 0) + 1;
        if (attempt <= (config.retryAttempts || RETRY_ATTEMPTS)) {
          config.metadata = { ...config.metadata, retryAttempt: attempt };
          return retryRequest(config, attempt);
        }
      }
      throw error;
    }
  },

  // Set authentication token in secure storage
  async setAuthToken(token: string): Promise<void> {
    await setSecureToken(token);
  },

  // Clear authentication token from secure storage
  async clearAuthToken(): Promise<void> {
    await clearSecureToken();
    delete apiClient.defaults.headers.Authorization;
  },

  // Get current token from secure storage
  async getAuthToken(): Promise<string | null> {
    return getSecureToken();
  },

  // Check if authenticated
  async isAuthenticated(): Promise<boolean> {
    const token = await getSecureToken();
    return !!token;
  },
};

// Export the raw axios instance for advanced usage
export { apiClient };

// Export default
export default api;
