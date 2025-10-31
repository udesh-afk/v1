import { MMKV } from 'react-native-mmkv';

// Initialize MMKV storage
const storage = new MMKV({
  id: 'map-hms-storage',
  encryptionKey: 'map-hms-secure-key-2025', // In production, use a proper key management
});

export class StorageService {
  static set(key: string, value: string): void {
    storage.set(key, value);
  }

  static get(key: string): string | undefined {
    return storage.getString(key);
  }

  static setObject<T>(key: string, value: T): void {
    storage.set(key, JSON.stringify(value));
  }

  static getObject<T>(key: string): T | null {
    const value = storage.getString(key);
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  static delete(key: string): void {
    storage.delete(key);
  }

  static clear(): void {
    storage.clearAll();
  }

  static has(key: string): boolean {
    return storage.contains(key);
  }
}

