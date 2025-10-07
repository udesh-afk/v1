import Constants from 'expo-constants';
import axios from 'axios';

export const API_BASE =
  (Constants.expoConfig?.extra as any)?.API_BASE ??
  process.env.EXPO_PUBLIC_API_BASE ??
  'http://localhost:8000';

// Remove double /api/v1 - use single base URL
export const api = axios.create({ baseURL: API_BASE });
