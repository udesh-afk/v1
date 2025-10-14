export type AppVariant = 'student' | 'staff';

const getEnv = (key: string): string | undefined => {
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key];
  }
  if (globalThis?.HermesInternal && (globalThis as any)[key]) {
    return (globalThis as any)[key];
  }
  return undefined;
};

export const getVariant = (): AppVariant => {
  const variant = getEnv('APP_VARIANT') || getEnv('MAP_APP_VARIANT');
  if (variant && variant.toLowerCase() === 'staff') {
    return 'staff';
  }
  return 'student';
};

export const getApiBaseUrl = (): string => {
  return (
    getEnv('API_BASE_URL') || getEnv('MAP_API_BASE_URL') || 'http://localhost:8000/api/v1'
  );
};
