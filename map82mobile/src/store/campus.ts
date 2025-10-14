import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { fetchCampuses, Campus } from '../api/campus';
import { ApiError } from '../lib/api-client';

type CampusState = {
  campuses: Campus[];
  loading: boolean;
  error?: string;
  load: () => Promise<void>;
};

export const useCampusStore = create<CampusState>()(
  devtools((set) => ({
    campuses: [],
    loading: false,
    async load() {
      set({ loading: true, error: undefined });
      try {
        const data = await fetchCampuses();
        set({ campuses: data, loading: false });
      } catch (error) {
        set({
          error: (error as ApiError)?.title ?? 'Failed to load campuses',
          loading: false,
        });
      }
    },
  })),
);

