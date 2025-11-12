import axios, {AxiosInstance, AxiosError} from 'axios';
import {getDeviceUuid} from './device';
import appConfig from '../../app.config.json';

// TODO: Replace with proper auth token management
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const getAuthToken = () => authToken;

// Use single base URL without double /api/v1
const baseURL = appConfig.API_BASE?.replace(/\/api\/v1$/, '') || 'http://localhost:8000';

const httpClient: AxiosInstance = axios.create({
  baseURL: `${baseURL}/api/v1`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor to attach headers
httpClient.interceptors.request.use(
  config => {
    // Attach Authorization header
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }

    // Attach Device UUID header
    const deviceUuid = getDeviceUuid();
    if (deviceUuid) {
      config.headers['X-Device-UUID'] = deviceUuid;
    }

    return config;
  },
  error => Promise.reject(error),
);

// Response interceptor for error handling
httpClient.interceptors.response.use(
  response => response,
  (error: AxiosError) => {
    // Handle 401 unauthorized
    if (error.response?.status === 401) {
      // TODO: Trigger logout/re-auth flow
      console.warn('Unauthorized - token expired or invalid');
    }

    return Promise.reject(error);
  },
);

export interface ApiError {
  code?: string;
  message: string;
  errors?: Record<string, string[]>;
}

export const parseApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    // Handle validation errors (422)
    if (error.response?.status === 422 && data?.errors) {
      const firstErrorKey = Object.keys(data.errors)[0];
      const firstError = data.errors[firstErrorKey]?.[0];

      return {
        code: firstError?.includes('E_') ? firstError : undefined,
        message: data.message || firstError || 'Validation error',
        errors: data.errors,
      };
    }

    // Handle other API errors
    return {
      code: data?.code,
      message: data?.message || error.message || 'An error occurred',
    };
  }

  return {
    message: error instanceof Error ? error.message : 'Unknown error',
  };
};

export default httpClient;

