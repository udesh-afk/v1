/**
 * Offline Queue Service
 * 
 * Manages offline actions for Guard (gate operations) and Warden (attendance).
 * Queues actions when offline and syncs when network is restored.
 */

import { apiService } from './api.service';
import { APP_CONFIG } from '../config/app.config';
import { StorageService } from './storage.service';

const OFFLINE_QUEUE_KEY = '@map/offline_queue';
const MAX_QUEUE_SIZE = 500; // Prevent queue overflow
const SYNC_RETRY_DELAY = 30000; // 30 seconds

export interface OfflineAction {
  id: string; // Client-generated UUID
  action_type: 'gate_out' | 'gate_in' | 'attendance_mark' | 'emergency_exit';
  client_timestamp: string; // ISO 8601
  payload: Record<string, any>;
  retry_count?: number;
}

interface SyncResult {
  processed: number;
  succeeded: number;
  failed: number;
  errors: Array<{
    index: number;
    action_type: string;
    error: string;
  }>;
}

class OfflineQueueService {
  private queue: OfflineAction[] = [];
  private isSyncing = false;
  private syncInterval: NodeJS.Timeout | null = null;
  private listeners: Set<(count: number) => void> = new Set();

  constructor() {
    try {
      this.loadQueue();
      this.setupNetworkListener();
    } catch (error) {
      console.warn('Offline queue service initialization error:', error);
      // Continue anyway - queue will work, just without network monitoring
    }
  }

  /**
   * Load queue from StorageService (MMKV)
   */
  private loadQueue(): void {
    try {
      const stored = StorageService.getObject<OfflineAction[]>(OFFLINE_QUEUE_KEY);
      if (stored) {
        this.queue = stored;
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Failed to load offline queue:', error);
    }
  }

  /**
   * Save queue to StorageService (MMKV)
   */
  private saveQueue(): void {
    try {
      StorageService.setObject(OFFLINE_QUEUE_KEY, this.queue);
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to save offline queue:', error);
    }
  }

  /**
   * Setup network state listener
   */
  private setupNetworkListener(): void {
    // Lazy import NetInfo to avoid native module errors
    import('@react-native-community/netinfo').then(({ default: NetInfo }) => {
      try {
        NetInfo.addEventListener(state => {
          if (state.isConnected && this.queue.length > 0) {
            console.log('Network restored, attempting sync...');
            this.sync();
          }
        });
      } catch (error) {
        console.warn('NetInfo not available, network monitoring disabled:', error);
      }
    }).catch((error) => {
      console.warn('Failed to load NetInfo, network monitoring disabled:', error);
    });

    // Also try syncing periodically if there's a queue
    this.syncInterval = setInterval(() => {
      if (this.queue.length > 0) {
        this.sync();
      }
    }, SYNC_RETRY_DELAY);
  }

  /**
   * Add an action to the offline queue
   */
  async addAction(
    actionType: OfflineAction['action_type'],
    payload: Record<string, any>
  ): Promise<void> {
    // Check queue size limit
    if (this.queue.length >= MAX_QUEUE_SIZE) {
      throw new Error('Offline queue is full. Please sync your pending actions first.');
    }

    const action: OfflineAction = {
      id: this.generateUUID(),
      action_type: actionType,
      client_timestamp: new Date().toISOString(),
      payload,
      retry_count: 0,
    };

    this.queue.push(action);
    this.saveQueue();

    console.log(`Action queued: ${actionType}`, payload);

    // Try to sync immediately (if online)
    this.sync();
  }

  /**
   * Sync all queued actions with backend
   */
  async sync(): Promise<SyncResult | null> {
    if (this.isSyncing || this.queue.length === 0) {
      return null;
    }

    // Check network connectivity (with error handling)
    try {
      const { default: NetInfo } = await import('@react-native-community/netinfo');
      const netInfo = await NetInfo.fetch();
      if (!netInfo.isConnected) {
        console.log('No network connection, sync delayed');
        return null;
      }
    } catch (error) {
      // If NetInfo fails, assume we're online and try to sync anyway
      console.warn('NetInfo check failed, attempting sync anyway:', error);
    }

    this.isSyncing = true;

    try {
      console.log(`Syncing ${this.queue.length} offline actions...`);

      const response = await apiService.post<{ data: SyncResult }>(
        `${APP_CONFIG.ENDPOINTS.OFFLINE_SYNC || '/offline/sync'}`,
        {
          actions: this.queue,
        }
      );

      const result = response.data;

      console.log('Sync completed:', result);

      // Remove succeeded actions from queue
      if (result.succeeded > 0) {
        // Keep only failed actions (by matching errors)
        const failedIndices = new Set(result.errors.map(e => e.index));
        this.queue = this.queue.filter((_, index) => failedIndices.has(index));
        this.saveQueue();
      }

      // Increment retry count for failed actions
      if (result.failed > 0) {
        this.queue.forEach((action, index) => {
          if (result.errors.some(e => e.index === index)) {
            action.retry_count = (action.retry_count || 0) + 1;
          }
        });
        this.saveQueue();
      }

      this.isSyncing = false;
      return result;

    } catch (error) {
      console.error('Sync failed:', error);
      this.isSyncing = false;
      
      // Increment retry count for all actions
      this.queue.forEach(action => {
        action.retry_count = (action.retry_count || 0) + 1;
      });
      this.saveQueue();

      throw error;
    }
  }

  /**
   * Get current queue
   */
  getQueue(): OfflineAction[] {
    return [...this.queue];
  }

  /**
   * Get queue count
   */
  getCount(): number {
    return this.queue.length;
  }

  /**
   * Clear the queue (use with caution!)
   */
  async clearQueue(): Promise<void> {
    this.queue = [];
    this.saveQueue();
  }

  /**
   * Subscribe to queue count changes
   */
  subscribe(listener: (count: number) => void): () => void {
    this.listeners.add(listener);
    listener(this.queue.length); // Call immediately with current count
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notify all listeners of queue count change
   */
  private notifyListeners(): void {
    const count = this.queue.length;
    this.listeners.forEach(listener => listener(count));
  }

  /**
   * Generate UUID for client-side action IDs
   */
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Cleanup (call when app is closing)
   */
  cleanup(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    this.listeners.clear();
  }
}

// Singleton instance
export const offlineQueueService = new OfflineQueueService();

