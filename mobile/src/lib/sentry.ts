/**
 * Sentry Error Tracking
 * Purpose: Centralized error tracking and monitoring
 * Usage: Import and call Sentry.captureException(error)
 * Config: Set SENTRY_DSN in .env
 * Owner: MAP Co-Pilot
 */

import * as Sentry from '@sentry/react-native';
import Config from 'react-native-config';

/**
 * Initialize Sentry error tracking
 * Should be called as early as possible in the app lifecycle
 */
export function initSentry() {
  if (!Config.SENTRY_DSN) {
    console.warn('[Sentry] DSN not configured, skipping initialization');
    return;
  }

  Sentry.init({
    dsn: Config.SENTRY_DSN,
    // Adjust sample rate for production
    tracesSampleRate: __DEV__ ? 1.0 : 0.2,
    environment: __DEV__ ? 'development' : 'production',
    enabled: !__DEV__, // Only track in production
    
    // Automatically capture native crashes
    enableNative: true,
    
    // Attach user context to errors
    beforeSend(event, hint) {
      // Redact sensitive data from errors
      if (event.request?.headers) {
        delete event.request.headers['Authorization'];
      }
      
      // Don't send network errors in development
      if (__DEV__ && hint.originalException instanceof Error) {
        if (hint.originalException.message.includes('Network')) {
          return null;
        }
      }
      
      return event;
    },
  });
  
  console.log('[Sentry] Initialized successfully');
}

/**
 * Set user context for error tracking
 */
export function identifyUser(userId: string, email?: string) {
  Sentry.setUser({
    id: userId,
    email: email,
  });
}

/**
 * Clear user context (on logout)
 */
export function clearUser() {
  Sentry.setUser(null);
}

/**
 * Manually capture an exception
 */
export function captureException(error: Error, context?: Record<string, any>) {
  if (context) {
    Sentry.setContext('additional', context);
  }
  Sentry.captureException(error);
}

/**
 * Manually capture a message
 */
export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  Sentry.captureMessage(message, level);
}

/**
 * Add breadcrumb for debugging
 */
export function addBreadcrumb(message: string, category: string, data?: Record<string, any>) {
  Sentry.addBreadcrumb({
    message,
    category,
    data,
    level: 'info',
  });
}

export { Sentry };

