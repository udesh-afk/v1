/**
 * Secure Storage Utility
 * Uses Keychain (iOS) / Keystore (Android) for sensitive data
 * 
 * This replaces AsyncStorage for security-sensitive data like tokens
 */

import * as Keychain from 'react-native-keychain';

const TOKEN_SERVICE = 'com.maphms.auth';
const TOKEN_KEY = 'auth_token';

export const SecureStorage = {
  /**
   * Store authentication token securely
   */
  async setToken(token: string): Promise<void> {
    try {
      await Keychain.setGenericPassword(TOKEN_KEY, token, {
        service: TOKEN_SERVICE,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED,
        securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE,
      });
    } catch (error) {
      console.error('[SecureStorage] Failed to store token:', error);
      throw new Error('Failed to securely store authentication token');
    }
  },

  /**
   * Retrieve authentication token securely
   */
  async getToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: TOKEN_SERVICE,
      });
      
      if (credentials) {
        return credentials.password;
      }
      
      return null;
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
      await Keychain.resetGenericPassword({
        service: TOKEN_SERVICE,
      });
    } catch (error) {
      console.error('[SecureStorage] Failed to remove token:', error);
      throw new Error('Failed to remove authentication token');
    }
  },

  /**
   * Check if token exists
   */
  async hasToken(): Promise<boolean> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: TOKEN_SERVICE,
      });
      return !!credentials;
    } catch (error) {
      console.error('[SecureStorage] Failed to check token:', error);
      return false;
    }
  },
};

