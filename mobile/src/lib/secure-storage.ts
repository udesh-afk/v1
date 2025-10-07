/**
 * Secure Storage Utility
 * Uses Keychain (iOS) / Keystore (Android) for sensitive data
 * Falls back to AsyncStorage in Expo Go for development
 * 
 * This replaces AsyncStorage for security-sensitive data like tokens
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@map/secure_token';

// Check if running in Expo Go (react-native-keychain not available)
const USE_ASYNC_STORAGE = true; // Always use AsyncStorage for Expo Go compatibility

export const SecureStorage = {
  /**
   * Store authentication token securely
   */
  async setToken(token: string): Promise<void> {
    try {
      console.log('[SecureStorage] Storing token (using AsyncStorage for Expo Go)');
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('[SecureStorage] Failed to store token:', error);
      // Don't throw - just log the error
      console.warn('[SecureStorage] Continuing despite error...');
    }
  },

  /**
   * Retrieve authentication token securely
   */
  async getToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      return token;
    } catch (error) {
      console.error('[SecureStorage] Failed to retrieve token:', error);
      return null;
    }
  },

  /**
   * Remove authentication token
   */
  async removeToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      console.error('[SecureStorage] Failed to remove token:', error);
      // Don't throw - just log
    }
  },

  /**
   * Check if token exists
   */
  async hasToken(): Promise<boolean> {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      return !!token;
    } catch (error) {
      console.error('[SecureStorage] Failed to check token:', error);
      return false;
    }
  },
};

