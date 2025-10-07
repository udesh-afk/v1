/**
 * API Client Tests
 * 
 * Tests for the standardized API client functionality including:
 * - Request/response interceptors
 * - Error handling
 * - Authentication token management
 * - Request deduplication
 * - Retry logic
 */

import { api, apiClient } from '../lib/api-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

// Mock dependencies
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  multiRemove: jest.fn(),
}));

jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(),
}));

jest.mock('../utils/device', () => ({
  getDeviceUuid: () => 'test-device-uuid',
}));

const mockAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
const mockNetInfo = NetInfo as jest.Mocked<typeof NetInfo>;

describe('API Client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAsyncStorage.getItem.mockResolvedValue(null);
    mockNetInfo.fetch.mockResolvedValue({
      isConnected: true,
      type: 'wifi',
    } as any);
  });

  describe('Authentication', () => {
    it('should set auth token correctly', async () => {
      const token = 'test-token';
      
      await api.setAuthToken(token);
      
      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith('@map/token', token);
    });

    it('should clear auth token correctly', async () => {
      await api.clearAuthToken();
      
      expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith('@map/token');
    });

    it('should get auth token correctly', async () => {
      const token = 'test-token';
      mockAsyncStorage.getItem.mockResolvedValue(token);
      
      const result = await api.getAuthToken();
      
      expect(result).toBe(token);
    });

    it('should check authentication status correctly', async () => {
      mockAsyncStorage.getItem.mockResolvedValue('test-token');
      
      const result = await api.isAuthenticated();
      
      expect(result).toBe(true);
    });
  });

  describe('Request Configuration', () => {
    it('should include proper headers', () => {
      expect(apiClient.defaults.baseURL).toBeDefined();
      expect(apiClient.defaults.timeout).toBe(30000);
      expect(apiClient.defaults.headers.Accept).toBe('application/json');
      expect(apiClient.defaults.headers['Content-Type']).toBe('application/json');
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors correctly', async () => {
      mockNetInfo.fetch.mockResolvedValue({
        isConnected: false,
        isInternetReachable: false,
      } as any);

      // Mock axios to throw network error
      jest.spyOn(apiClient, 'request').mockRejectedValue({
        response: undefined,
        request: {},
        config: {},
      });

      try {
        await api.get('/test');
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.title).toBe('No internet connection');
        expect(error.status).toBe(0);
      }

      jest.restoreAllMocks();
    });

    it('should handle 401 errors correctly', async () => {
      jest.spyOn(apiClient, 'request').mockRejectedValue({
        response: {
          status: 401,
          data: { title: 'Unauthorized', detail: 'Authentication required' },
        },
        config: { metadata: { requestId: 'test-req-id' } },
      });

      try {
        await api.get('/test');
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.title).toBe('Unauthorized');
        expect(error.status).toBe(401);
        expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith('@map/token');
      }

      jest.restoreAllMocks();
    });
  });

  describe('Request Methods', () => {
    beforeEach(() => {
      // Mock successful response
      jest.spyOn(apiClient, 'request').mockResolvedValue({
        data: { success: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: { metadata: { requestId: 'test-request-id' } },
      } as any);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should make GET requests correctly', async () => {
      const response = await api.get('/test');
      
      expect(response.data).toEqual({ success: true });
      expect(response.status).toBe(200);
    });

    it('should make POST requests correctly', async () => {
      const data = { test: 'data' };
      const response = await api.post('/test', data);
      
      expect(response.data).toEqual({ success: true });
    });

    it('should make PUT requests correctly', async () => {
      const data = { test: 'data' };
      const response = await api.put('/test', data);
      
      expect(response.data).toEqual({ success: true });
    });

    it('should make PATCH requests correctly', async () => {
      const data = { test: 'data' };
      const response = await api.patch('/test', data);
      
      expect(response.data).toEqual({ success: true });
    });

    it('should make DELETE requests correctly', async () => {
      const response = await api.delete('/test');
      
      expect(response.data).toEqual({ success: true });
    });
  });
});
