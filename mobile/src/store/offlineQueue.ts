import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import create from 'zustand';
import { v4 as uuid } from 'uuid';

type Job = { 
  id: string; 
  method: 'POST'|'PUT'|'PATCH'; 
  url: string; 
  body: any; 
  headers?: Record<string,string>; 
  attempts: number; 
  createdAt: number; 
  key: string;
  description?: string; // Human-readable description for UI
};

type State = { 
  outbox: Job[]; 
  isRetrying: boolean;
  enqueue: (j: Omit<Job,'id'|'attempts'|'createdAt'|'key'>) => Promise<void>; 
  flush: () => Promise<void>;
  removeJob: (jobId: string) => Promise<void>;
  retryJob: (jobId: string) => Promise<void>;
};

const STORAGE_KEY = 'offline_outbox_v1';
const MAX_RETRY_ATTEMPTS = 3;

export const useOfflineQueue = create<State>((set, get) => ({
  outbox: [],
  isRetrying: false,

  enqueue: async (j) => {
    const job: Job = { 
      id: uuid(), 
      attempts: 0, 
      createdAt: Date.now(), 
      key: uuid(), 
      description: j.description || `${j.method} ${j.url}`,
      ...j 
    };
    
    const outbox = [...get().outbox, job];
    set({ outbox }); 
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(outbox));
    
    // Try to flush immediately if online
    const online = await NetInfo.fetch().then(s => s.isConnected);
    if (online) {
      get().flush();
    }
  },

  flush: async () => {
    const state = await AsyncStorage.getItem(STORAGE_KEY);
    const queue: Job[] = state ? JSON.parse(state) : get().outbox;
    const online = await NetInfo.fetch().then(s => s.isConnected);
    
    if (!online || queue.length === 0) return;

    set({ isRetrying: true });

    const next: Job[] = [];
    for (const job of queue) {
      try {
        const res = await fetch(job.url, {
          method: job.method,
          headers: { 
            'Content-Type': 'application/json', 
            'Accept': 'application/json', 
            'Idempotency-Key': job.key, 
            ...(job.headers || {}) 
          },
          body: JSON.stringify(job.body),
        });
        
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        
        console.log(`✅ Offline job succeeded: ${job.description}`);
      } catch (error) {
        job.attempts += 1;
        if (job.attempts < MAX_RETRY_ATTEMPTS) {
          next.push(job);
          console.log(`⚠️ Offline job failed (attempt ${job.attempts}/${MAX_RETRY_ATTEMPTS}): ${job.description}`);
        } else {
          console.log(`❌ Offline job permanently failed: ${job.description}`);
        }
      }
    }
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    set({ outbox: next, isRetrying: false });
  },

  removeJob: async (jobId: string) => {
    const outbox = get().outbox.filter(job => job.id !== jobId);
    set({ outbox });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(outbox));
  },

  retryJob: async (jobId: string) => {
    const job = get().outbox.find(j => j.id === jobId);
    if (!job) return;

    // Move job to front of queue for immediate retry
    const otherJobs = get().outbox.filter(j => j.id !== jobId);
    const outbox = [job, ...otherJobs];
    
    set({ outbox });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(outbox));
    
    // Try to flush immediately
    get().flush();
  }
}));

// Auto-flush when network returns
NetInfo.addEventListener(state => { 
  if (state.isConnected && !useOfflineQueue.getState().isRetrying) {
    useOfflineQueue.getState().flush(); 
  }
});

// Helper functions for common API calls
export const queueStudentOutPass = (apiBase: string, token: string, data: any) => {
  return useOfflineQueue.getState().enqueue({
    method: 'POST',
    url: `${apiBase}/api/v1/outpasses`,
    body: data,
    headers: { 'Authorization': `Bearer ${token}` },
    description: 'Create out-pass request'
  });
};

export const queueAttendanceMark = (apiBase: string, token: string, sessionId: string, roomId: string, data: any) => {
  return useOfflineQueue.getState().enqueue({
    method: 'POST',
    url: `${apiBase}/api/v1/attendance/sessions/${sessionId}/rooms/${roomId}/mark`,
    body: data,
    headers: { 'Authorization': `Bearer ${token}` },
    description: 'Mark attendance'
  });
};

export const queueAttendanceMarkV2 = (apiBase: string, token: string, sessionId: number, roomId: number, data: any) => {
  return useOfflineQueue.getState().enqueue({
    method: 'POST',
    url: `${apiBase}/api/v1/attendance/sessions/${sessionId}/rooms/${roomId}/mark`,
    body: data,
    headers: { 'Authorization': `Bearer ${token}` },
    description: 'Mark attendance V2'
  });
};

export const queueTicketComment = (apiBase: string, token: string, ticketId: string, data: any) => {
  return useOfflineQueue.getState().enqueue({
    method: 'POST',
    url: `${apiBase}/api/v1/tickets/${ticketId}/comments`,
    body: data,
    headers: { 'Authorization': `Bearer ${token}` },
    description: 'Add ticket comment'
  });
};
