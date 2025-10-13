import {create} from 'zustand';
import NetInfo from '@react-native-community/netinfo';
import * as GateAPI from '../api/gate';
import {startHeartbeat as startHeartbeatUtil} from '../utils/device';
import type {ApiError} from '../utils/http';

export interface OutPass {
  id: number;
  student_id: number;
  start_at: string;
  return_by: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'completed';
}

export interface Visitor {
  id: number;
  name?: string;
  phone?: string;
  whom_to_meet?: string;
  within_window: boolean;
}

interface OfflineAction {
  type: 'gateOut' | 'gateIn' | 'allowVisitor' | 'denyVisitor';
  payload: any;
  timestamp: number;
}

interface GateState {
  outpasses: OutPass[];
  visitors: Visitor[];
  visitorsWindow?: {
    start: string;
    end: string;
    within_window: boolean;
  };
  // Split loading states for better UX
  fetchingOutpasses: boolean;
  fetchingVisitors: boolean;
  mutating: boolean; // for gate in/out/visitor actions
  lastError?: string;
  offlineQueue: OfflineAction[];
  isOnline: boolean;

  // Actions
  fetchOutpasses: (hostelId?: number) => Promise<void>;
  fetchVisitors: (hostelId?: number) => Promise<void>;
  gateOut: (
    payload: GateAPI.GateOutPayload,
  ) => Promise<GateAPI.GateOutResponse>;
  gateIn: (payload: GateAPI.GateInPayload) => Promise<GateAPI.GateInResponse>;
  allowVisitor: (
    id: number,
    payload: GateAPI.VisitorAllowPayload,
  ) => Promise<void>;
  denyVisitor: (id: number, payload: GateAPI.VisitorDenyPayload) => Promise<void>;
  startHeartbeat: (hostelId: number) => void;
  retryOfflineQueue: () => Promise<void>;
  setOnlineStatus: (online: boolean) => void;
}

export const useGateStore = create<GateState>((set, get) => ({
  outpasses: [],
  visitors: [],
  visitorsWindow: undefined,
  fetchingOutpasses: false,
  fetchingVisitors: false,
  mutating: false,
  lastError: undefined,
  offlineQueue: [],
  isOnline: true,

  fetchOutpasses: async (hostelId?: number) => {
    set({fetchingOutpasses: true, lastError: undefined});
    try {
      const outpasses = await GateAPI.getOutpassesToday(hostelId);
      set({outpasses, fetchingOutpasses: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, fetchingOutpasses: false});
    }
  },

  fetchVisitors: async (hostelId?: number) => {
    set({fetchingVisitors: true, lastError: undefined});
    try {
      const response = await GateAPI.getVisitorsToday(hostelId);
      set({
        visitors: response.visitors,
        visitorsWindow: response.window,
        fetchingVisitors: false,
      });
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, fetchingVisitors: false});
    }
  },

  gateOut: async (payload: GateAPI.GateOutPayload) => {
    const {isOnline, offlineQueue} = get();

    if (!isOnline) {
      // Queue for offline retry
      set({
        offlineQueue: [
          ...offlineQueue,
          {type: 'gateOut', payload, timestamp: Date.now()},
        ],
      });
      throw new Error('Offline - queued for retry');
    }

    set({mutating: true, lastError: undefined});
    try {
      const result = await GateAPI.postGateOut(payload);
      set({mutating: false});
      return result;
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, mutating: false});
      throw apiError;
    }
  },

  gateIn: async (payload: GateAPI.GateInPayload) => {
    const {isOnline, offlineQueue} = get();

    if (!isOnline) {
      // Queue for offline retry
      set({
        offlineQueue: [
          ...offlineQueue,
          {type: 'gateIn', payload, timestamp: Date.now()},
        ],
      });
      throw new Error('Offline - queued for retry');
    }

    set({mutating: true, lastError: undefined});
    try {
      const result = await GateAPI.postGateIn(payload);
      set({mutating: false});
      return result;
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, mutating: false});
      throw apiError;
    }
  },

  allowVisitor: async (id: number, payload: GateAPI.VisitorAllowPayload) => {
    const {isOnline, offlineQueue} = get();

    if (!isOnline) {
      set({
        offlineQueue: [
          ...offlineQueue,
          {type: 'allowVisitor', payload: {id, ...payload}, timestamp: Date.now()},
        ],
      });
      throw new Error('Offline - queued for retry');
    }

    set({mutating: true, lastError: undefined});
    try {
      await GateAPI.postVisitorAllow(id, payload);
      set({mutating: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, mutating: false});
      throw apiError;
    }
  },

  denyVisitor: async (id: number, payload: GateAPI.VisitorDenyPayload) => {
    const {isOnline, offlineQueue} = get();

    if (!isOnline) {
      set({
        offlineQueue: [
          ...offlineQueue,
          {type: 'denyVisitor', payload: {id, ...payload}, timestamp: Date.now()},
        ],
      });
      throw new Error('Offline - queued for retry');
    }

    set({mutating: true, lastError: undefined});
    try {
      await GateAPI.postVisitorDeny(id, payload);
      set({mutating: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, mutating: false});
      throw apiError;
    }
  },

  startHeartbeat: (hostelId: number) => {
    startHeartbeatUtil(hostelId, async (payload) => {
      await GateAPI.postHeartbeat(payload);
    });
  },

  retryOfflineQueue: async () => {
    const {offlineQueue} = get();
    if (offlineQueue.length === 0) return;

    const failedQueue: OfflineAction[] = [];

    for (const action of offlineQueue) {
      try {
        switch (action.type) {
          case 'gateOut':
            await GateAPI.postGateOut(action.payload);
            break;
          case 'gateIn':
            await GateAPI.postGateIn(action.payload);
            break;
          case 'allowVisitor':
            await GateAPI.postVisitorAllow(
              action.payload.id,
              action.payload,
            );
            break;
          case 'denyVisitor':
            await GateAPI.postVisitorDeny(action.payload.id, action.payload);
            break;
        }
      } catch (error) {
        // Keep failed actions in queue
        failedQueue.push(action);
      }
    }

    set({offlineQueue: failedQueue});
  },

  setOnlineStatus: (online: boolean) => {
    const {isOnline, retryOfflineQueue} = get();
    
    if (online && !isOnline) {
      // Just came back online, retry queue
      retryOfflineQueue();
    }
    
    set({isOnline: online});
  },
}));

// Set up NetInfo listener
NetInfo.addEventListener(state => {
  useGateStore.getState().setOnlineStatus(state.isConnected ?? true);
});

