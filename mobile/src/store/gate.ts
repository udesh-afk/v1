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
  loading: boolean;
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
  outpasses: [
    { id: 1, student_id: 1, start_at: '2024-01-01T10:00:00Z', return_by: '2024-01-01T18:00:00Z' },
    { id: 2, student_id: 2, start_at: '2024-01-01T11:00:00Z', return_by: '2024-01-01T19:00:00Z' },
    { id: 3, student_id: 3, start_at: '2024-01-01T12:00:00Z', return_by: '2024-01-01T20:00:00Z' },
  ],
  visitors: [
    { id: 1, name: 'John Doe', phone: '+1234567890', whom_to_meet: 'Student 1', within_window: true },
    { id: 2, name: 'Jane Smith', phone: '+1234567891', whom_to_meet: 'Student 2', within_window: false },
  ],
  visitorsWindow: {
    start: '16:00',
    end: '19:00',
    within_window: true,
  },
  loading: false,
  lastError: undefined,
  offlineQueue: [],
  isOnline: true,

  fetchOutpasses: async (hostelId?: number) => {
    set({loading: true, lastError: undefined});
    try {
      // For demo, use mock data
      const mockOutpasses = [
        { id: 1, student_id: 1, start_at: '2024-01-01T10:00:00Z', return_by: '2024-01-01T18:00:00Z' },
        { id: 2, student_id: 2, start_at: '2024-01-01T11:00:00Z', return_by: '2024-01-01T19:00:00Z' },
        { id: 3, student_id: 3, start_at: '2024-01-01T12:00:00Z', return_by: '2024-01-01T20:00:00Z' },
      ];
      set({outpasses: mockOutpasses, loading: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, loading: false});
    }
  },

  fetchVisitors: async (hostelId?: number) => {
    set({loading: true, lastError: undefined});
    try {
      // For demo, use mock data
      const mockResponse = {
        visitors: [
          { id: 1, name: 'John Doe', phone: '+1234567890', whom_to_meet: 'Student 1', within_window: true },
          { id: 2, name: 'Jane Smith', phone: '+1234567891', whom_to_meet: 'Student 2', within_window: false },
        ],
        window: {
          start: '16:00',
          end: '19:00',
          within_window: true,
        },
      };
      set({
        visitors: mockResponse.visitors,
        visitorsWindow: mockResponse.window,
        loading: false,
      });
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, loading: false});
    }
  },

  gateOut: async (payload: GateAPI.GateOutPayload) => {
    set({loading: true, lastError: undefined});
    try {
      // For demo, simulate success
      console.log('Demo: Gate OUT recorded for', payload.student_uid);
      const result = {
        success: true,
        message: 'Student OUT recorded successfully',
        outpass_id: Math.floor(Math.random() * 1000),
        verified: payload.method === 'otp',
      };
      set({loading: false});
      return result;
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, loading: false});
      throw apiError;
    }
  },

  gateIn: async (payload: GateAPI.GateInPayload) => {
    set({loading: true, lastError: undefined});
    try {
      // For demo, simulate success
      console.log('Demo: Gate IN recorded for', payload.student_uid);
      const result = {
        success: true,
        message: 'Student IN recorded successfully',
        late_minutes: Math.floor(Math.random() * 30), // Random late minutes
      };
      set({loading: false});
      return result;
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, loading: false});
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

    set({loading: true, lastError: undefined});
    try {
      await GateAPI.postVisitorAllow(id, payload);
      set({loading: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, loading: false});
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

    set({loading: true, lastError: undefined});
    try {
      await GateAPI.postVisitorDeny(id, payload);
      set({loading: false});
    } catch (error) {
      const apiError = error as ApiError;
      set({lastError: apiError.message, loading: false});
      throw apiError;
    }
  },

  startHeartbeat: (hostelId: number) => {
    startHeartbeatUtil(hostelId, GateAPI.postHeartbeat);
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

