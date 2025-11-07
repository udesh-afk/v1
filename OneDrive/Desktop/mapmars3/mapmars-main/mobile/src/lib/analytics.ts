// Mock analytics for Expo Go compatibility
// In production, you can install @segment/analytics-react-native

export const analytics = {
  track: (event: string, properties?: Record<string, unknown>) => {
    if (__DEV__) {
      console.log('[Analytics] Track:', event, properties);
    }
  },
  identify: (userId: string, traits?: Record<string, unknown>) => {
    if (__DEV__) {
      console.log('[Analytics] Identify:', userId, traits);
    }
  },
};

export function track(event: string, properties?: Record<string, unknown>): void {
  analytics.track(event, properties);
}

export function identify(userId: string, traits?: Record<string, unknown>): void {
  analytics.identify(userId, traits);
}

