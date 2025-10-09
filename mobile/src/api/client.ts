import axios, { AxiosError, AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = (__DEV__ ? process.env.API_BASE : undefined) ?? 'http://localhost:8000/api/v1';
const TOKEN_KEY = '@map/token';

export type ApiError = {
  code: string;
  title: string;
  detail?: string;
  status: number;
};

const client: AxiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      const { data, status } = error.response;

      const apiError: ApiError = {
        status,
        code: (data as ApiError)?.code ?? 'UNKNOWN_ERROR',
        title: (data as ApiError)?.title ?? error.message,
        detail: (data as ApiError)?.detail,
      };

      return Promise.reject(apiError);
    }

    if (error.request) {
      return Promise.reject<ApiError>({
        status: 408,
        code: 'REQUEST_TIMEOUT',
        title: 'The request timed out.',
      });
    }

    return Promise.reject<ApiError>({
      status: 500,
      code: 'NETWORK_ERROR',
      title: error.message,
    });
  },
);

export async function setAuthToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearAuthToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export default client;

