import Constants from 'expo-constants';
import axios from 'axios';

export const API_BASE =
  (Constants.expoConfig?.extra as any)?.API_BASE ??
  process.env.EXPO_PUBLIC_API_BASE ??
  'http://localhost:8001';

export const api = axios.create({ baseURL: `${API_BASE}/api/v1` });
