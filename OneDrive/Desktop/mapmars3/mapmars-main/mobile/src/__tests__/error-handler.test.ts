/**
 * Error Handler Tests
 * 
 * Tests for the runtime error handling functionality including:
 * - Error categorization
 * - User-friendly error messages
 * - Retry logic
 * - Error tracking
 */

import { errorHandler, ErrorCategory, handleError, handleRetryableError } from '../utils/error-handler';
import { track } from '../lib/analytics';

// Mock analytics
jest.mock('../lib/analytics', () => ({
  track: jest.fn(),
}));

const mockTrack = track as jest.MockedFunction<typeof track>;

describe('Error Handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Error Categorization', () => {
    it('should categorize network errors correctly', async () => {
      const networkError = {
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Network Error',
      };

      await errorHandler.handleError(networkError, {}, { showAlert: false });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        category: ErrorCategory.NETWORK,
      }));
    });

    it.skip('should categorize authentication errors correctly', async () => {
      const authError = {
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      };

      await errorHandler.handleError(authError, {}, { showAlert: false });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        category: ErrorCategory.AUTHENTICATION,
      }));
    });

    it.skip('should categorize validation errors correctly', async () => {
      const validationError = {
        status: 422,
        code: 'VALIDATION_ERROR',
        errors: { email: ['Invalid email format'] },
      };

      await errorHandler.handleError(validationError, {}, { showAlert: false });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        category: ErrorCategory.VALIDATION,
      }));
    });

    it.skip('should categorize permission errors correctly', async () => {
      const permissionError = {
        status: 403,
        code: 'FORBIDDEN',
        message: 'Access denied',
      };

      await errorHandler.handleError(permissionError, {}, { showAlert: false });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        category: ErrorCategory.PERMISSION,
      }));
    });

    it.skip('should categorize server errors correctly', async () => {
      const serverError = {
        status: 500,
        code: 'SERVER_ERROR',
        message: 'Internal server error',
      };

      await errorHandler.handleError(serverError, {}, { showAlert: false });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        category: ErrorCategory.SERVER,
      }));
    });
  });

  describe('User-Friendly Messages', () => {
    it('should use API error title when available', async () => {
      const apiError = {
        title: 'Custom error title',
        detail: 'Custom error detail',
        status: 400,
      };

      await errorHandler.handleError(apiError, {}, { showAlert: false });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        message: 'Custom error title',
      }));
    });

    it('should use fallback message when provided', async () => {
      const error = new Error('Generic error');
      const fallbackMessage = 'Custom fallback message';

      await errorHandler.handleError(error, {}, { 
        showAlert: false, 
        fallbackMessage 
      });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        message: fallbackMessage,
      }));
    });

    it.skip('should use category-based message for unknown errors', async () => {
      const unknownError = new Error('Unknown error');

      await errorHandler.handleError(unknownError, {}, { showAlert: false });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        message: 'An unexpected error occurred. Please try again.',
      }));
    });
  });

  describe('Retry Logic', () => {
    it('should retry network errors successfully', async () => {
      let attemptCount = 0;
      const mockOperation = jest.fn().mockImplementation(() => {
        attemptCount++;
        if (attemptCount === 1) {
          throw { status: 0, code: 'NETWORK_ERROR' };
        }
        return Promise.resolve('success');
      });

      const result = await handleRetryableError(mockOperation, {
        screen: 'TestScreen',
        action: 'testAction',
      });

      expect(result).toBe('success');
      expect(mockOperation).toHaveBeenCalledTimes(2);
    });

    it.skip('should not retry non-retryable errors', async () => {
      const mockOperation = jest.fn().mockRejectedValue({
        status: 403,
        code: 'FORBIDDEN',
      });

      await expect(
        handleRetryableError(mockOperation, {
          screen: 'TestScreen',
          action: 'testAction',
        })
      ).rejects.toMatchObject({
        status: 403,
        code: 'FORBIDDEN',
      });

      expect(mockOperation).toHaveBeenCalledTimes(1);
    }, 10000);

    it.skip('should respect max retry limit', async () => {
      const mockOperation = jest.fn().mockRejectedValue({
        status: 0,
        code: 'NETWORK_ERROR',
      });

      await expect(
        handleRetryableError(mockOperation, {
          screen: 'TestScreen',
          action: 'testAction',
        }, 2)
      ).rejects.toThrow('Max retry attempts exceeded');

      expect(mockOperation).toHaveBeenCalledTimes(3); // Initial + 2 retries
    }, 15000);
  });

  describe('Error Context', () => {
    it('should include context information in tracking', async () => {
      const error = new Error('Test error');
      const context = {
        screen: 'TestScreen',
        action: 'testAction',
        userId: 'user123',
        metadata: { custom: 'data' },
      };

      await errorHandler.handleError(error, context, { showAlert: false });

      expect(mockTrack).toHaveBeenCalledWith('error_occurred', expect.objectContaining({
        screen: 'TestScreen',
        action: 'testAction',
        userId: 'user123',
        custom: 'data',
      }));
    });
  });

  describe('Options', () => {
    it('should respect showAlert option', async () => {
      const error = new Error('Test error');
      
      // Mock Alert.alert
      const mockAlert = jest.fn();
      jest.doMock('react-native', () => ({
        Alert: { alert: mockAlert },
      }));

      await errorHandler.handleError(error, {}, { showAlert: false });

      expect(mockAlert).not.toHaveBeenCalled();
    });

    it('should respect logError option', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = new Error('Test error');

      await errorHandler.handleError(error, {}, { 
        showAlert: false, 
        logError: false 
      });

      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should respect trackError option', async () => {
      const error = new Error('Test error');

      await errorHandler.handleError(error, {}, { 
        showAlert: false, 
        trackError: false 
      });

      expect(mockTrack).not.toHaveBeenCalled();
    });
  });
});
