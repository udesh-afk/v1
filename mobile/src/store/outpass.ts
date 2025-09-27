import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { createOutPass, fetchOutPasses, OutPass, OutPassReason } from '../api/outpass';
import { generateIdempotencyKey } from '../utils/idempotency';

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
};

export const useOutPassStore = create<OutPassState>()(
  devtools((set, get) => ({
    outpasses: [],
    loading: false,
    pendingSync: 0,
    async fetchAll() {
      set({ loading: true, error: undefined });
      try {
        const response = await fetchOutPasses();
        set({ outpasses: response.data, loading: false });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load out passes';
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
          error: error instanceof Error ? error.message : 'Failed to create out pass',
        }));
      }
    },
  }))
);
