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
  storageWarning?: string;
  enqueue: (j: Omit<Job,'id'|'attempts'|'createdAt'|'key'>) => Promise<void>; 
  flush: () => Promise<void>;
  removeJob: (jobId: string) => Promise<void>;
  retryJob: (jobId: string) => Promise<void>;
  checkStorageSize: () => Promise<void>;
  clear: () => Promise<void>;
};

const STORAGE_KEY = 'offline_outbox_v1';
const MAX_RETRY_ATTEMPTS = 3;

// AsyncStorage limits (conservative estimates)
const MAX_STORAGE_BYTES = 5 * 1024 * 1024; // 5 MB (leave 1 MB buffer from 6 MB limit)
const MAX_QUEUE_SIZE = 100; // Maximum number of jobs to queue

/**
 * Calculate approximate size of a value in bytes
 */
function calculateSize(value: any): number {
  const str = JSON.stringify(value);
  // UTF-16 uses 2 bytes per character in JavaScript
  return str.length * 2;
}

/**
 * Get total size of AsyncStorage usage
 */
async function getTotalStorageSize(): Promise<number> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const items = await AsyncStorage.multiGet(keys);
    
    let totalSize = 0;
    for (const [key, value] of items) {
      if (value) {
        totalSize += calculateSize({ [key]: value });
      }
    }
    
    return totalSize;
  } catch (error) {
    console.error('[OfflineQueue] Failed to calculate storage size:', error);
    return 0;
  }
}

export const useOfflineQueue = create<State>((set, get) => ({
  outbox: [],
  isRetrying: false,
  storageWarning: undefined,

  checkStorageSize: async () => {
    const totalSize = await getTotalStorageSize();
    const percentUsed = (totalSize / MAX_STORAGE_BYTES) * 100;
    
    if (percentUsed > 90) {
      set({ storageWarning: 'Storage almost full. Please sync or clear old data.' });
      console.warn(`[OfflineQueue] Storage ${percentUsed.toFixed(1)}% full (${(totalSize / 1024).toFixed(1)} KB / ${(MAX_STORAGE_BYTES / 1024).toFixed(0)} KB)`);
    } else if (percentUsed > 75) {
      set({ storageWarning: 'Storage usage high. Consider syncing soon.' });
      console.info(`[OfflineQueue] Storage ${percentUsed.toFixed(1)}% full`);
    } else {
      set({ storageWarning: undefined });
    }
  },

  enqueue: async (j) => {
    const currentOutbox = get().outbox;
    
    // Check queue size limit
    if (currentOutbox.length >= MAX_QUEUE_SIZE) {
      console.error('[OfflineQueue] Queue is full. Cannot enqueue new job.');
      throw new Error('Offline queue is full. Please sync pending changes first.');
    }

    const job: Job = { 
      id: uuid(), 
      attempts: 0, 
      createdAt: Date.now(), 
      key: uuid(), 
      description: j.description || `${j.method} ${j.url}`,
      ...j 
    };
    
    // Check if adding this job would exceed storage limit
    const jobSize = calculateSize(job);
    const currentSize = await getTotalStorageSize();
    
    if (currentSize + jobSize > MAX_STORAGE_BYTES) {
      console.error('[OfflineQueue] Storage limit would be exceeded. Triggering emergency flush.');
      
      // Try to flush existing queue first
      await get().flush();
      
      // Recheck after flush
      const newSize = await getTotalStorageSize();
      if (newSize + jobSize > MAX_STORAGE_BYTES) {
        throw new Error('Storage full. Cannot queue offline action. Please ensure you are online.');
      }
    }
    
    const outbox = [...currentOutbox, job];
    set({ outbox }); 
    
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(outbox));
      console.log(`[OfflineQueue] Queued job (${outbox.length} total, ~${(jobSize / 1024).toFixed(1)} KB)`);
    } catch (error: any) {
      // Handle AsyncStorage write errors (typically quota exceeded)
      if (error.message?.includes('QuotaExceededError') || error.message?.includes('quota')) {
        console.error('[OfflineQueue] Storage quota exceeded!');
        // Remove job from in-memory queue
        set({ outbox: currentOutbox });
        throw new Error('Device storage full. Cannot save offline changes.');
      }
      throw error;
    }
    
    // Check storage health
    await get().checkStorageSize();
    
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
    let successCount = 0;
    let failCount = 0;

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
        
        successCount++;
        console.log(`✅ Offline job succeeded: ${job.description}`);
      } catch (error) {
        job.attempts += 1;
        if (job.attempts < MAX_RETRY_ATTEMPTS) {
          next.push(job);
          console.log(`⚠️ Offline job failed (attempt ${job.attempts}/${MAX_RETRY_ATTEMPTS}): ${job.description}`);
        } else {
          failCount++;
          console.log(`❌ Offline job permanently failed: ${job.description}`);
        }
      }
    }
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    set({ outbox: next, isRetrying: false });
    
    // Check storage health after flush
    await get().checkStorageSize();
    
    if (successCount > 0) {
      console.log(`[OfflineQueue] Flush complete: ${successCount} succeeded, ${failCount} failed, ${next.length} remaining`);
    }
  },

  clear: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ outbox: [], storageWarning: undefined });
    console.log('[OfflineQueue] Queue cleared');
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

// Initialize storage check on load
useOfflineQueue.getState().checkStorageSize();

// Set up periodic storage health checks (every 5 minutes)
setInterval(() => {
  useOfflineQueue.getState().checkStorageSize();
}, 5 * 60 * 1000);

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
