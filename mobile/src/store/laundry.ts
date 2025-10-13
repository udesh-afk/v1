import {create} from 'zustand';
import NetInfo from '@react-native-community/netinfo';
import * as LaundryAPI from '../api/laundry';
import type {ApiError} from '../utils/http';

interface OfflineAction {
  type: 'updateCycleStatus' | 'collectRequest' | 'deliverRequest' | 'updateRequestStatus';
  payload: any;
  timestamp: number;
}

interface LaundryState {
  // Data
  cycles: LaundryAPI.LaundryCycle[];
  currentCycle: LaundryAPI.LaundryCycle | null;
  requests: LaundryAPI.LaundryRequest[];
  currentRequest: LaundryAPI.LaundryRequest | null;
  
  // UI State
  loading: boolean;
  error: string | null;
  
  // Offline Support
  offlineQueue: OfflineAction[];
  isOnline: boolean;

  // Cycle Actions
  fetchCycles: (statuses?: string[]) => Promise<void>;
  fetchCycle: (cycleId: number) => Promise<void>;
  updateCycleStatus: (
    cycleId: number,
    status: LaundryAPI.LaundryCycleStatus,
    notes?: string
  ) => Promise<void>;
  
  // Request Actions
  fetchRequests: (cycleId: number) => Promise<void>;
  fetchRequest: (requestId: number) => Promise<void>;
  collectRequest: (
    requestId: number,
    payload: LaundryAPI.CollectRequestPayload
  ) => Promise<void>;
  deliverRequest: (
    requestId: number,
    payload: LaundryAPI.DeliverRequestPayload
  ) => Promise<void>;
  updateRequestStatus: (
    requestId: number,
    status: LaundryAPI.LaundryRequestStatus
  ) => Promise<void>;

  // Offline Queue Management
  retryOfflineQueue: () => Promise<void>;
  setOnlineStatus: (online: boolean) => void;
  clearError: () => void;
}

export const useLaundryStore = create<LaundryState>((set, get) => {
  // Setup network listener
  NetInfo.addEventListener(state => {
    const online = state.isConnected === true;
    get().setOnlineStatus(online);
    if (online) {
      get().retryOfflineQueue();
    }
  });

  return {
    cycles: [],
    currentCycle: null,
    requests: [],
    currentRequest: null,
    loading: false,
    error: null,
    offlineQueue: [],
    isOnline: true,

    fetchCycles: async (statuses?: string[]) => {
      set({loading: true, error: null});
      try {
        const cycles = await LaundryAPI.getLaundryCycles(statuses);
        set({cycles, loading: false});
      } catch (error) {
        const apiError = error as ApiError;
        set({error: apiError.message, loading: false});
      }
    },

    fetchCycle: async (cycleId: number) => {
      set({loading: true, error: null});
      try {
        const cycle = await LaundryAPI.getLaundryCycle(cycleId);
        set({currentCycle: cycle, loading: false});
      } catch (error) {
        const apiError = error as ApiError;
        set({error: apiError.message, loading: false});
      }
    },

    updateCycleStatus: async (
      cycleId: number,
      status: LaundryAPI.LaundryCycleStatus,
      notes?: string
    ) => {
      const {isOnline, offlineQueue} = get();
      
      if (!isOnline) {
        // Queue for later
        set({
          offlineQueue: [
            ...offlineQueue,
            {
              type: 'updateCycleStatus',
              payload: {cycleId, status, notes},
              timestamp: Date.now(),
            },
          ],
        });
        return;
      }

      try {
        const updatedCycle = await LaundryAPI.updateCycleStatus(cycleId, {status, notes});
        
        // Update local state
        set(state => ({
          currentCycle: state.currentCycle?.id === cycleId ? updatedCycle : state.currentCycle,
          cycles: state.cycles.map(c => c.id === cycleId ? updatedCycle : c),
        }));
      } catch (error) {
        const apiError = error as ApiError;
        set({error: apiError.message});
        throw error;
      }
    },

    fetchRequests: async (cycleId: number) => {
      set({loading: true, error: null});
      try {
        const requests = await LaundryAPI.getRequestsForCycle(cycleId);
        set({requests, loading: false});
      } catch (error) {
        const apiError = error as ApiError;
        set({error: apiError.message, loading: false});
      }
    },

    fetchRequest: async (requestId: number) => {
      set({loading: true, error: null});
      try {
        const request = await LaundryAPI.getLaundryRequest(requestId);
        set({currentRequest: request, loading: false});
      } catch (error) {
        const apiError = error as ApiError;
        set({error: apiError.message, loading: false});
      }
    },

    collectRequest: async (
      requestId: number,
      payload: LaundryAPI.CollectRequestPayload
    ) => {
      const {isOnline, offlineQueue} = get();
      
      if (!isOnline) {
        set({
          offlineQueue: [
            ...offlineQueue,
            {
              type: 'collectRequest',
              payload: {requestId, ...payload},
              timestamp: Date.now(),
            },
          ],
        });
        return;
      }

      try {
        const updatedRequest = await LaundryAPI.collectRequest(requestId, payload);
        set(state => ({
          currentRequest: state.currentRequest?.id === requestId ? updatedRequest : state.currentRequest,
          requests: state.requests.map(r => r.id === requestId ? updatedRequest : r),
        }));
      } catch (error) {
        const apiError = error as ApiError;
        set({error: apiError.message});
        throw error;
      }
    },

    deliverRequest: async (
      requestId: number,
      payload: LaundryAPI.DeliverRequestPayload
    ) => {
      const {isOnline, offlineQueue} = get();
      
      if (!isOnline) {
        set({
          offlineQueue: [
            ...offlineQueue,
            {
              type: 'deliverRequest',
              payload: {requestId, ...payload},
              timestamp: Date.now(),
            },
          ],
        });
        return;
      }

      try {
        const updatedRequest = await LaundryAPI.deliverRequest(requestId, payload);
        set(state => ({
          currentRequest: state.currentRequest?.id === requestId ? updatedRequest : state.currentRequest,
          requests: state.requests.map(r => r.id === requestId ? updatedRequest : r),
        }));
      } catch (error) {
        const apiError = error as ApiError;
        set({error: apiError.message});
        throw error;
      }
    },

    updateRequestStatus: async (
      requestId: number,
      status: LaundryAPI.LaundryRequestStatus
    ) => {
      const {isOnline, offlineQueue} = get();
      
      if (!isOnline) {
        set({
          offlineQueue: [
            ...offlineQueue,
            {
              type: 'updateRequestStatus',
              payload: {requestId, status},
              timestamp: Date.now(),
            },
          ],
        });
        return;
      }

      try {
        const updatedRequest = await LaundryAPI.updateRequestStatus(requestId, status);
        set(state => ({
          currentRequest: state.currentRequest?.id === requestId ? updatedRequest : state.currentRequest,
          requests: state.requests.map(r => r.id === requestId ? updatedRequest : r),
        }));
      } catch (error) {
        const apiError = error as ApiError;
        set({error: apiError.message});
        throw error;
      }
    },

    retryOfflineQueue: async () => {
      const {offlineQueue} = get();
      if (offlineQueue.length === 0) return;

      const successfulActions: number[] = [];

      for (let i = 0; i < offlineQueue.length; i++) {
        const action = offlineQueue[i];
        try {
          switch (action.type) {
            case 'updateCycleStatus':
              await LaundryAPI.updateCycleStatus(
                action.payload.cycleId,
                {status: action.payload.status, notes: action.payload.notes}
              );
              break;
            case 'collectRequest':
              await LaundryAPI.collectRequest(action.payload.requestId, action.payload);
              break;
            case 'deliverRequest':
              await LaundryAPI.deliverRequest(action.payload.requestId, action.payload);
              break;
            case 'updateRequestStatus':
              await LaundryAPI.updateRequestStatus(
                action.payload.requestId,
                action.payload.status
              );
              break;
          }
          successfulActions.push(i);
        } catch (error) {
          console.warn('Failed to retry action:', action, error);
        }
      }

      // Remove successful actions from queue
      set({
        offlineQueue: offlineQueue.filter((_, i) => !successfulActions.includes(i)),
      });
    },

    setOnlineStatus: (online: boolean) => set({isOnline: online}),
    clearError: () => set({error: null}),
  };
});
