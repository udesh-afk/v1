import {create} from 'zustand';
import NetInfo from '@react-native-community/netinfo';
import * as RectorAPI from '../api/rector';
import type {ApiError} from '../utils/http';

interface OfflineAction {
  type: 'approveOutPass' | 'declineOutPass' | 'addIncidentNote';
  payload: any;
  timestamp: number;
}

interface RectorState {
  // Data
  dashboard: RectorAPI.DashboardMetrics | null;
  approvals: RectorAPI.OutPassApproval[];
  incidents: RectorAPI.Incident[];
  hostelHealth: RectorAPI.HostelHealth[];
  analytics: RectorAPI.Analytics | null;

  // Loading states
  fetchingDashboard: boolean;
  fetchingApprovals: boolean;
  fetchingIncidents: boolean;
  fetchingHealth: boolean;
  fetchingAnalytics: boolean;
  mutating: boolean;

  // Error & offline
  lastError?: string;
  offlineQueue: OfflineAction[];
  isOnline: boolean;

  // Actions
  fetchDashboard: () => Promise<void>;
  fetchApprovals: (filters?: any) => Promise<void>;
  fetchIncidents: (filters?: any) => Promise<void>;
  fetchHostelHealth: () => Promise<void>;
  fetchAnalytics: () => Promise<void>;
  decideOutPass: (
    id: number,
    decision: 'approved' | 'declined',
    note?: string,
  ) => Promise<void>;
  addIncidentNote: (id: number, note: string) => Promise<void>;
  retryOfflineQueue: () => Promise<void>;
  setOnlineStatus: (online: boolean) => void;
}

export const useRectorStore = create<RectorState>((set, get) => ({
  dashboard: null,
  approvals: [],
  incidents: [],
  hostelHealth: [],
  analytics: null,
  fetchingDashboard: false,
  fetchingApprovals: false,
  fetchingIncidents: false,
  fetchingHealth: false,
  fetchingAnalytics: false,
  mutating: false,
  lastError: undefined,
  offlineQueue: [],
  isOnline: true,

  fetchDashboard: async () => {
    set({fetchingDashboard: true, lastError: undefined});
    try {
      const dashboard = await RectorAPI.getDashboard();
      set({dashboard, fetchingDashboard: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, fetchingDashboard: false});
    }
  },

  fetchApprovals: async (filters?: any) => {
    set({fetchingApprovals: true, lastError: undefined});
    try {
      const result = await RectorAPI.getApprovalQueue(filters);
      set({approvals: result.data, fetchingApprovals: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, fetchingApprovals: false});
    }
  },

  fetchIncidents: async (filters?: any) => {
    set({fetchingIncidents: true, lastError: undefined});
    try {
      const result = await RectorAPI.getIncidents(filters);
      set({incidents: result.data, fetchingIncidents: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, fetchingIncidents: false});
    }
  },

  fetchHostelHealth: async () => {
    set({fetchingHealth: true, lastError: undefined});
    try {
      const hostelHealth = await RectorAPI.getHostelHealth();
      set({hostelHealth, fetchingHealth: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, fetchingHealth: false});
    }
  },

  fetchAnalytics: async () => {
    set({fetchingAnalytics: true, lastError: undefined});
    try {
      const analytics = await RectorAPI.getAnalytics();
      set({analytics, fetchingAnalytics: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, fetchingAnalytics: false});
    }
  },

  decideOutPass: async (
    id: number,
    decision: 'approved' | 'declined',
    note?: string,
  ) => {
    const {isOnline, offlineQueue} = get();

    if (!isOnline) {
      // Queue for offline retry
      set({
        offlineQueue: [
          ...offlineQueue,
          {
            type:
              decision === 'approved' ? 'approveOutPass' : 'declineOutPass',
            payload: {id, decision, note},
            timestamp: Date.now(),
          },
        ],
      });
      throw new Error('Offline - queued for retry');
    }

    set({mutating: true, lastError: undefined});
    try {
      await RectorAPI.decideOutPass(id, {status: decision, note});

      // Optimistic update: remove from approvals list
      set(state => ({
        approvals: state.approvals.filter(a => a.id !== id),
        mutating: false,
      }));
    } catch (error: any) {
      const apiError = error as ApiError;
      
      // Check if it's a step-up OTP required error (428)
      if (error?.response?.status === 428 || error?.status === 428) {
        set({mutating: false});
        // Throw with additional metadata for step-up detection
        throw {
          ...apiError,
          status: 428,
          step_up_required: true,
        };
      }
      
      set({lastError: apiError.message, mutating: false});
      throw apiError;
    }
  },

  addIncidentNote: async (id: number, note: string) => {
    const {isOnline, offlineQueue} = get();

    if (!isOnline) {
      set({
        offlineQueue: [
          ...offlineQueue,
          {type: 'addIncidentNote', payload: {id, note}, timestamp: Date.now()},
        ],
      });
      throw new Error('Offline - queued for retry');
    }

    set({mutating: true, lastError: undefined});
    try {
      await RectorAPI.addIncidentNote(id, note);
      set({mutating: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, mutating: false});
      throw apiError;
    }
  },

  retryOfflineQueue: async () => {
    const {offlineQueue} = get();
    if (offlineQueue.length === 0) return;

    const failedQueue: OfflineAction[] = [];

    for (const action of offlineQueue) {
      try {
        switch (action.type) {
          case 'approveOutPass':
          case 'declineOutPass':
            await RectorAPI.decideOutPass(action.payload.id, {
              status: action.payload.decision,
              note: action.payload.note,
            });
            break;
          case 'addIncidentNote':
            await RectorAPI.addIncidentNote(
              action.payload.id,
              action.payload.note,
            );
            break;
        }
      } catch (error) {
        failedQueue.push(action);
      }
    }

    set({offlineQueue: failedQueue});
  },

  setOnlineStatus: (online: boolean) => {
    const {isOnline, retryOfflineQueue} = get();

    if (online && !isOnline) {
      retryOfflineQueue();
    }

    set({isOnline: online});
  },
}));

// Set up NetInfo listener
NetInfo.addEventListener(state => {
  useRectorStore.getState().setOnlineStatus(state.isConnected ?? true);
});

