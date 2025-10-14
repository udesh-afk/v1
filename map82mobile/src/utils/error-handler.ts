/**
 * Runtime Error Handler
 * 
 * Features:
 * - Centralized error handling
 * - Error categorization and logging
 * - User-friendly error messages
 * - Error reporting to analytics
 * - Retry mechanisms
 * - Offline error handling
 */

import { Alert } from 'react-native';
import { ApiError } from '../lib/api-client';
import { track } from '../lib/analytics';

export enum ErrorCategory {
  NETWORK = 'network',
  AUTHENTICATION = 'authentication',
  VALIDATION = 'validation',
  PERMISSION = 'permission',
  SERVER = 'server',
  UNKNOWN = 'unknown',
}

export interface ErrorContext {
  screen?: string;
  action?: string;
  userId?: string;
  timestamp?: number;
  metadata?: Record<string, any>;
}

export interface ErrorHandlingOptions {
  showAlert?: boolean;
  logError?: boolean;
  trackError?: boolean;
  retryable?: boolean;
  retryCount?: number;
  maxRetries?: number;
  fallbackMessage?: string;
}

class ErrorHandler {
  private retryAttempts = new Map<string, number>();
  private readonly maxRetries = 3;

  /**
   * Handle any error with appropriate categorization and user feedback
   */
  handleError(
    error: any,
    context: ErrorContext = {},
    options: ErrorHandlingOptions = {}
  ): Promise<void> {
    const {
      showAlert = true,
      logError = true,
      trackError = true,
      retryable = false,
      retryCount = 0,
      maxRetries = this.maxRetries,
      fallbackMessage,
    } = options;

    const category = this.categorizeError(error);
    const userMessage = this.getUserMessage(error, category, fallbackMessage);

    // Log error for debugging
    if (logError) {
      console.error('Error handled:', {
        error,
        category,
        context,
        userMessage,
      });
    }

    // Track error for analytics
    if (trackError) {
      track('error_occurred', {
        category,
        message: userMessage,
        screen: context.screen,
        action: context.action,
        userId: context.userId,
        timestamp: context.timestamp || Date.now(),
        ...context.metadata,
      });
    }

    // Show user-friendly alert
    if (showAlert) {
      this.showErrorAlert(userMessage, category, error, context);
    }

    return Promise.resolve();
  }

  /**
   * Categorize error based on type and content
   */
  private categorizeError(error: any): ErrorCategory {
    // Check authentication errors first (401)
    if (this.isAuthenticationError(error)) {
      return ErrorCategory.AUTHENTICATION;
    }

    // Check permission errors (403)
    if (this.isPermissionError(error)) {
      return ErrorCategory.PERMISSION;
    }

    // Check validation errors (422)
    if (this.isValidationError(error)) {
      return ErrorCategory.VALIDATION;
    }

    // Check server errors (500+)
    if (this.isServerError(error)) {
      return ErrorCategory.SERVER;
    }

    // Check network errors last (no response, timeout, etc.)
    if (this.isNetworkError(error)) {
      return ErrorCategory.NETWORK;
    }

    return ErrorCategory.UNKNOWN;
  }

  /**
   * Get user-friendly error message
   */
  private getUserMessage(
    error: any,
    category: ErrorCategory,
    fallbackMessage?: string
  ): string {
    // Use fallback message if provided
    if (fallbackMessage) {
      return fallbackMessage;
    }

    // Handle API errors with structured messages
    if (this.isApiError(error)) {
      const apiError = error as ApiError;
      if (apiError.title) {
        return apiError.title;
      }
      if (apiError.detail) {
        return apiError.detail;
      }
    }

    // Category-based messages
    switch (category) {
      case ErrorCategory.NETWORK:
        return 'Please check your internet connection and try again.';
      case ErrorCategory.AUTHENTICATION:
        return 'Your session has expired. Please log in again.';
      case ErrorCategory.VALIDATION:
        return 'Please check your input and try again.';
      case ErrorCategory.PERMISSION:
        return 'You do not have permission to perform this action.';
      case ErrorCategory.SERVER:
        return 'Something went wrong on our end. Please try again later.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }

  /**
   * Show error alert to user
   */
  private showErrorAlert(
    message: string,
    category: ErrorCategory,
    error: any,
    context: ErrorContext
  ): void {
    const title = this.getAlertTitle(category);
    
    Alert.alert(
      title,
      message,
      [
        {
          text: 'OK',
          style: 'default',
        },
        ...(category === ErrorCategory.AUTHENTICATION ? [{
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            // TODO: Trigger logout flow
            console.log('Logout triggered due to auth error');
          },
        }] : []),
      ],
      { cancelable: true }
    );
  }

  /**
   * Get alert title based on error category
   */
  private getAlertTitle(category: ErrorCategory): string {
    switch (category) {
      case ErrorCategory.NETWORK:
        return 'Connection Error';
      case ErrorCategory.AUTHENTICATION:
        return 'Authentication Required';
      case ErrorCategory.VALIDATION:
        return 'Invalid Input';
      case ErrorCategory.PERMISSION:
        return 'Access Denied';
      case ErrorCategory.SERVER:
        return 'Server Error';
      default:
        return 'Error';
    }
  }

  /**
   * Check if error is a network error
   */
  private isNetworkError(error: any): boolean {
    return (
      error?.code === 'NETWORK_ERROR' ||
      error?.status === 0 ||
      error?.message?.includes('Network Error') ||
      error?.message?.includes('timeout') ||
      !error?.response
    );
  }

  /**
   * Check if error is an authentication error
   */
  private isAuthenticationError(error: any): boolean {
    return (
      error?.status === 401 ||
      error?.code === 'UNAUTHORIZED' ||
      error?.message?.includes('authentication') ||
      error?.message?.includes('token')
    );
  }

  /**
   * Check if error is a validation error
   */
  private isValidationError(error: any): boolean {
    return (
      error?.status === 422 ||
      error?.code === 'VALIDATION_ERROR' ||
      error?.message?.includes('validation') ||
      error?.errors
    );
  }

  /**
   * Check if error is a permission error
   */
  private isPermissionError(error: any): boolean {
    return (
      error?.status === 403 ||
      error?.code === 'FORBIDDEN' ||
      error?.message?.includes('permission') ||
      error?.message?.includes('forbidden')
    );
  }

  /**
   * Check if error is a server error
   */
  private isServerError(error: any): boolean {
    return (
      error?.status >= 500 ||
      error?.code === 'SERVER_ERROR' ||
      error?.message?.includes('server')
    );
  }

  /**
   * Check if error is an API error
   */
  private isApiError(error: any): error is ApiError {
    return (
      error &&
      typeof error === 'object' &&
      (error.title || error.detail || error.status)
    );
  }

  /**
   * Handle retry logic for retryable errors
   */
  async handleRetryableError<T>(
    operation: () => Promise<T>,
    context: ErrorContext = {},
    maxRetries: number = this.maxRetries
  ): Promise<T> {
    const operationKey = `${context.screen || 'unknown'}_${context.action || 'unknown'}`;
    const currentAttempts = this.retryAttempts.get(operationKey) || 0;

    if (currentAttempts >= maxRetries) {
      this.retryAttempts.delete(operationKey);
      throw new Error('Max retry attempts exceeded');
    }

    try {
      const result = await operation();
      this.retryAttempts.delete(operationKey);
      return result;
    } catch (error) {
      const category = this.categorizeError(error);
      
      // Only retry for network and server errors
      if (category === ErrorCategory.NETWORK || category === ErrorCategory.SERVER) {
        this.retryAttempts.set(operationKey, currentAttempts + 1);
        
        // Wait before retrying (exponential backoff)
        const delay = Math.pow(2, currentAttempts) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        return this.handleRetryableError(operation, context, maxRetries);
      }
      
      // Don't retry for other error types
      this.retryAttempts.delete(operationKey);
      throw error;
    }
  }

  /**
   * Clear retry attempts for a specific context
   */
  clearRetryAttempts(context: ErrorContext): void {
    const operationKey = `${context.screen || 'unknown'}_${context.action || 'unknown'}`;
    this.retryAttempts.delete(operationKey);
  }

  /**
   * Clear all retry attempts
   */
  clearAllRetryAttempts(): void {
    this.retryAttempts.clear();
  }
}

// Export singleton instance
export const errorHandler = new ErrorHandler();

// Export convenience functions
export const handleError = (
  error: any,
  context?: ErrorContext,
  options?: ErrorHandlingOptions
) => errorHandler.handleError(error, context, options);

export const handleRetryableError = <T>(
  operation: () => Promise<T>,
  context?: ErrorContext,
  maxRetries?: number
) => errorHandler.handleRetryableError(operation, context, maxRetries);

export default errorHandler;
