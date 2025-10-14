import axios from 'axios';
import { getApiBaseUrl } from '../config/appConfig';

export const API_BASE = getApiBaseUrl();

export const api = axios.create({ baseURL: API_BASE });

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('Unauthorized response from API');
    }
    return Promise.reject(error);
  }
);
