import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { createOutPass, fetchOutPasses, OutPass, OutPassReason } from '../api/outpass';
import { generateIdempotencyKey } from '../utils/idempotency';
import { ApiError } from '../lib/api-client';
import { track } from '../lib/analytics';

export type OutPassState = {
  outpasses: OutPass[];
  loading: boolean;
  error?: string;
  pendingSync: number;
  fetchAll: () => Promise<void>;
  create: (payload: {
    hostelId: string;
    reason: OutPassReason;
    overnight: boolean;
    validUntil: string;
    note?: string;
  }) => Promise<void>;
  syncPending: () => Promise<void>;
};

type PendingOutPass = {
  hostelId: string;
  reason: OutPassReason;
  overnight: boolean;
  validUntil: string;
  note?: string;
  idempotencyKey: string;
};

const QUEUE_KEY = '@map/pending-outpasses';

export const useOutPassStore = create<OutPassState>()(
  devtools((set) => ({
    outpasses: [],
    loading: false,
    pendingSync: 0,
    async fetchAll() {
      set({ loading: true, error: undefined });
      try {
        const response = await fetchOutPasses();
        set({ outpasses: response.data, loading: false });
      } catch (error) {
        const message = (error as ApiError)?.title ?? 'Failed to load out passes';
        set({ error: message, loading: false });
      }
    },
    async create({ hostelId, reason, overnight, validUntil, note }) {
      const idempotencyKey = generateIdempotencyKey();
      const optimistic: OutPass = {
        id: `temp-${idempotencyKey}`,
        tenant_id: 'current',
        hostel_id: hostelId,
        student_id: 'current',
        reason,
        overnight,
        status: 'pending',
        requested_at: new Date().toISOString(),
        decided_at: null,
        valid_until: validUntil,
        note,
      };
      set((state) => ({ outpasses: [optimistic, ...state.outpasses] }));

      try {
        const isOnline = await NetInfo.fetch().then((state) => state.isConnected ?? false);

        if (!isOnline) {
          await enqueuePending({ hostelId, reason, overnight, validUntil, note, idempotencyKey });
          set((state) => ({ pendingSync: state.pendingSync + 1 }));
          track('outpass_queued_offline');
          return;
        }

        const created = await createOutPass(
          {
            hostel_id: hostelId,
            reason,
            overnight,
            valid_until: validUntil,
            note,
          },
          idempotencyKey,
        );

        set((state) => ({
          outpasses: state.outpasses.map((item) => (item.id === optimistic.id ? created : item)),
        }));
      } catch (error) {
        set((state) => ({
          outpasses: state.outpasses.filter((item) => item.id !== optimistic.id),
          error: (error as ApiError)?.title ?? 'Failed to create out pass',
        }));
      }
    },
    async syncPending() {
      const queue = await getPendingQueue();
      if (queue.length === 0) {
        return;
      }

      const remaining: PendingOutPass[] = [];

      for (const pending of queue) {
        try {
          const created = await createOutPass(
            {
              hostel_id: pending.hostelId,
              reason: pending.reason,
              overnight: pending.overnight,
              valid_until: pending.validUntil,
              note: pending.note,
            },
            pending.idempotencyKey,
          );

          set((state) => ({
            outpasses: [created, ...state.outpasses],
          }));
          track('outpass_synced');
        } catch (error) {
          remaining.push(pending);
        }
      }

      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
      set({ pendingSync: remaining.length });
    },
  }))
);

async function enqueuePending(entry: PendingOutPass): Promise<void> {
  const queue = await getPendingQueue();
  queue.push(entry);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

async function getPendingQueue(): Promise<PendingOutPass[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as PendingOutPass[];
  } catch {
    return [];
  }
}

NetInfo.addEventListener((state) => {
  if (state.isConnected) {
    useOutPassStore.getState().syncPending();
  }
});
