/**
 * Checklist Store - State management for checklists
 * 
 * Features:
 * - Fetch and cache today's checklists
 * - Mark items with offline queue support
 * - Submit checklists with retry logic
 * - Sync offline actions when back online
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getTodayChecklists,
  markChecklistItem,
  submitChecklist,
  ChecklistInstance,
  MarkItemPayload,
} from '../api/checklist';

const STORAGE_KEY = '@checklist_offline_queue';

interface QueuedAction {
  id: string;
  type: 'mark_item' | 'submit';
  instanceId: number;
  itemCode?: string;
  payload?: MarkItemPayload;
  timestamp: number;
  retries: number;
}

interface ChecklistState {
  // State
  checklists: ChecklistInstance[];
  loading: boolean;
  error: string | null;
  offlineQueue: QueuedAction[];
  syncing: boolean;
  lastFetch: number | null;

  // Actions
  fetchToday: (token: string, shift?: string) => Promise<void>;
  markItem: (
    token: string,
    instanceId: number,
    code: string,
    state: 'Done' | 'NA',
    comment?: string,
    photoUrls?: string[]
  ) => Promise<void>;
  submit: (token: string, instanceId: number) => Promise<void>;
  syncOfflineQueue: (token: string) => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

export const useChecklistStore = create<ChecklistState>((set, get) => ({
  // Initial state
  checklists: [],
  loading: false,
  error: null,
  offlineQueue: [],
  syncing: false,
  lastFetch: null,

  // Fetch today's checklists
  fetchToday: async (token: string, shift?: string) => {
    set({ loading: true, error: null });

    try {
      const checklists = await getTodayChecklists(token, shift);
      set({
        checklists,
        loading: false,
        lastFetch: Date.now(),
      });

      // Auto-sync offline queue if we have pending actions
      const { offlineQueue } = get();
      if (offlineQueue.length > 0) {
        get().syncOfflineQueue(token);
      }
    } catch (error: any) {
      set({
        loading: false,
        error: error?.response?.data?.message || 'Failed to fetch checklists',
      });
    }
  },

  // Mark a checklist item
  markItem: async (
    token: string,
    instanceId: number,
    code: string,
    state: 'Done' | 'NA',
    comment?: string,
    photoUrls?: string[]
  ) => {
    const payload: MarkItemPayload = {
      state,
      comment,
      photo_urls: photoUrls,
    };

    // Optimistically update UI
    set((prev) => ({
      checklists: prev.checklists.map((checklist) => {
        if (checklist.id === instanceId) {
          const updatedItems = checklist.items.map((item) => {
            if (item.code === code) {
              return {
                ...item,
                state,
                comment,
                photo_urls: photoUrls,
                completed_at: state === 'Done' ? new Date().toISOString() : undefined,
              };
            }
            return item;
          });

          const completedCount = updatedItems.filter(
            (item) => item.state === 'Done' || item.state === 'NA'
          ).length;

          return {
            ...checklist,
            items: updatedItems,
            completed_tasks: completedCount,
          };
        }
        return checklist;
      }),
    }));

    try {
      await markChecklistItem(token, instanceId, code, payload);
      // Success - no need to queue
    } catch (error: any) {
      // Queue for offline sync
      const action: QueuedAction = {
        id: `${instanceId}_${code}_${Date.now()}`,
        type: 'mark_item',
        instanceId,
        itemCode: code,
        payload,
        timestamp: Date.now(),
        retries: 0,
      };

      set((prev) => ({
        offlineQueue: [...prev.offlineQueue, action],
      }));

      // Persist queue to storage
      await saveQueueToStorage(get().offlineQueue);

      console.log('Queued checklist item for offline sync:', action.id);
    }
  },

  // Submit checklist
  submit: async (token: string, instanceId: number) => {
    set({ loading: true, error: null });

    try {
      const updatedChecklist = await submitChecklist(token, instanceId);

      set((prev) => ({
        checklists: prev.checklists.map((c) =>
          c.id === instanceId ? updatedChecklist : c
        ),
        loading: false,
      }));
    } catch (error: any) {
      // Queue for offline sync
      const action: QueuedAction = {
        id: `submit_${instanceId}_${Date.now()}`,
        type: 'submit',
        instanceId,
        timestamp: Date.now(),
        retries: 0,
      };

      set((prev) => ({
        offlineQueue: [...prev.offlineQueue, action],
        loading: false,
      }));

      // Persist queue to storage
      await saveQueueToStorage(get().offlineQueue);

      // Update checklist status optimistically
      set((prev) => ({
        checklists: prev.checklists.map((c) =>
          c.id === instanceId
            ? { ...c, status: 'Submitted' as const, submitted_at: new Date().toISOString() }
            : c
        ),
      }));

      console.log('Queued checklist submission for offline sync:', action.id);
    }
  },

  // Sync offline queue
  syncOfflineQueue: async (token: string) => {
    const { offlineQueue } = get();
    if (offlineQueue.length === 0 || get().syncing) return;

    set({ syncing: true });

    const successfulActions: string[] = [];
    const failedActions: QueuedAction[] = [];

    for (const action of offlineQueue) {
      try {
        if (action.type === 'mark_item' && action.itemCode && action.payload) {
          await markChecklistItem(token, action.instanceId, action.itemCode, action.payload);
          successfulActions.push(action.id);
        } else if (action.type === 'submit') {
          await submitChecklist(token, action.instanceId);
          successfulActions.push(action.id);
        }
      } catch (error) {
        // Retry logic - max 3 retries
        if (action.retries < 3) {
          failedActions.push({ ...action, retries: action.retries + 1 });
        } else {
          console.error('Max retries reached for action:', action.id);
        }
      }
    }

    // Update queue - remove successful, keep failed
    const newQueue = failedActions;
    set({ offlineQueue: newQueue, syncing: false });

    // Persist updated queue
    await saveQueueToStorage(newQueue);

    console.log(`Sync complete: ${successfulActions.length} successful, ${failedActions.length} failed`);

    // Refresh checklists after sync
    if (successfulActions.length > 0) {
      get().fetchToday(token);
    }
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Reset store
  reset: () =>
    set({
      checklists: [],
      loading: false,
      error: null,
      offlineQueue: [],
      syncing: false,
      lastFetch: null,
    }),
}));

// Helper: Save queue to AsyncStorage
async function saveQueueToStorage(queue: QueuedAction[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  } catch (error) {
    console.error('Failed to save offline queue:', error);
  }
}

// Helper: Load queue from AsyncStorage
export async function loadOfflineQueue(): Promise<QueuedAction[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load offline queue:', error);
    return [];
  }
}

// Helper: Get pending checklist count
export function getPendingChecklistCount(checklists: ChecklistInstance[]): number {
  return checklists.filter((c) => c.status === 'Pending' && c.completed_tasks < c.total_tasks)
    .length;
}

// Helper: Get sent-back checklist count
export function getSentBackChecklistCount(checklists: ChecklistInstance[]): number {
  return checklists.filter((c) => c.status === 'SentBack').length;
}




