import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { fetchHostels, Hostel } from '../api/hostel';
import { ApiError } from '../lib/api-client';

type HostelState = {
  hostels: Hostel[];
  loading: boolean;
  error?: string;
  load: (campusId?: string) => Promise<void>;
};

export const useHostelStore = create<HostelState>()(
  devtools((set) => ({
    hostels: [],
    loading: false,
    async load(campusId?: string) {
      set({ loading: true, error: undefined });
      try {
        const data = await fetchHostels(campusId ? { campusId } : undefined);
        set({ hostels: data, loading: false });
      } catch (error) {
        set({
          error: (error as ApiError)?.title ?? 'Failed to load hostels',
          loading: false,
        });
      }
    },
  })),
);

