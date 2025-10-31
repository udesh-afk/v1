/**
 * useOfflineQueue Hook
 * 
 * React hook for accessing offline queue functionality
 */

import { useState, useEffect } from 'react';
import { offlineQueueService, OfflineAction } from '../services/offline-queue.service';

interface UseOfflineQueueResult {
  queueCount: number;
  queue: OfflineAction[];
  isOnline: boolean;
  isSyncing: boolean;
  addAction: (
    actionType: OfflineAction['action_type'],
    payload: Record<string, any>
  ) => Promise<void>;
  sync: () => Promise<void>;
  clearQueue: () => Promise<void>;
}

export const useOfflineQueue = (): UseOfflineQueueResult => {
  const [queueCount, setQueueCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Subscribe to queue count changes
    let unsubscribe: (() => void) | undefined;
    let unsubscribeNet: (() => void) | undefined;

    try {
      unsubscribe = offlineQueueService?.subscribe((count) => {
        setQueueCount(count);
      });
    } catch (error) {
      console.warn('Failed to subscribe to offline queue service:', error);
    }

    // Setup network listener (with error handling)
    import('@react-native-community/netinfo')
      .then(({ default: NetInfo }) => {
        try {
          unsubscribeNet = NetInfo.addEventListener(state => {
            setIsOnline(state.isConnected || false);
          });
        } catch (error) {
          console.warn('NetInfo listener setup failed:', error);
          setIsOnline(true); // Assume online if NetInfo fails
        }
      })
      .catch((error) => {
        console.warn('NetInfo not available, assuming online:', error);
        setIsOnline(true); // Assume online if NetInfo fails
      });

    return () => {
      if (unsubscribe) unsubscribe();
      if (unsubscribeNet) unsubscribeNet();
    };
  }, []);

  const addAction = async (
    actionType: OfflineAction['action_type'],
    payload: Record<string, any>
  ): Promise<void> => {
    if (!offlineQueueService) {
      throw new Error('Offline queue service is not available');
    }
    await offlineQueueService.addAction(actionType, payload);
  };

  const sync = async (): Promise<void> => {
    if (!offlineQueueService) {
      console.warn('Offline queue service is not available');
      return;
    }
    setIsSyncing(true);
    try {
      await offlineQueueService.sync();
    } finally {
      setIsSyncing(false);
    }
  };

  const clearQueue = async (): Promise<void> => {
    if (!offlineQueueService) {
      console.warn('Offline queue service is not available');
      return;
    }
    await offlineQueueService.clearQueue();
  };

  return {
    queueCount,
    queue: offlineQueueService?.getQueue() || [],
    isOnline,
    isSyncing,
    addAction,
    sync,
    clearQueue,
  };
};

