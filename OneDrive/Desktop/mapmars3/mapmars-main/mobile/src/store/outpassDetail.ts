import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { fetchOutPass, OutPassDetail } from '../api/outpass';
import { ApiError } from '../lib/api-client';

type OutPassDetailState = {
  detail: OutPassDetail | null;
  loading: boolean;
  error?: string;
  load: (id: string) => Promise<void>;
};

export const useOutPassDetailStore = create<OutPassDetailState>()(
  devtools((set) => ({
    detail: null,
    loading: false,
    async load(id: string) {
      set({ loading: true, error: undefined });
      try {
        const data = await fetchOutPass(id);
        set({ detail: data, loading: false });
      } catch (error) {
        set({
          error: (error as ApiError)?.title ?? 'Failed to load out pass',
          loading: false,
        });
      }
    },
  })),
);

