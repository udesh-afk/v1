import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import create from 'zustand';
import { v4 as uuid } from 'uuid';

type Job = { id: string; method: 'POST'|'PUT'|'PATCH'; url: string; body: any; headers?: Record<string,string>; attempts: number; createdAt: number; key: string; };
type State = { outbox: Job[]; enqueue: (j: Omit<Job,'id'|'attempts'|'createdAt'|'key'>) => Promise<void>; flush: () => Promise<void>; };

const STORAGE_KEY = 'offline_outbox_v1';

export const useOfflineQueue = create<State>((set, get) => ({
  outbox: [],
  enqueue: async (j) => {
    const job: Job = { id: uuid(), attempts:0, createdAt: Date.now(), key: uuid(), ...j };
    const outbox = [...get().outbox, job];
    set({ outbox }); await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(outbox));
  },
  flush: async () => {
    const state = await AsyncStorage.getItem(STORAGE_KEY);
    const queue: Job[] = state ? JSON.parse(state) : get().outbox;
    const online = await NetInfo.fetch().then(s => s.isConnected);
    if (!online) return;

    const next: Job[] = [];
    for (const job of queue) {
      try {
        const res = await fetch(job.url, {
          method: job.method,
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Idempotency-Key': job.key, ...(job.headers||{}) },
          body: JSON.stringify(job.body),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch {
        job.attempts += 1;
        if (job.attempts < 5) next.push(job);
      }
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    set({ outbox: next });
  }
}));

// Auto-flush when network returns
NetInfo.addEventListener(state => { if (state.isConnected) useOfflineQueue.getState().flush(); });
