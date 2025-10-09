import { createClient } from '@segment/analytics-react-native';

const writeKey = process.env.ANALYTICS_WRITE_KEY ?? 'debug-key';

export const analytics = createClient({
  writeKey,
  debug: __DEV__,
});

export function track(event: string, properties?: Record<string, unknown>): void {
  analytics.track(event, properties);
}

export function identify(userId: string, traits?: Record<string, unknown>): void {
  analytics.identify(userId, traits);
}

