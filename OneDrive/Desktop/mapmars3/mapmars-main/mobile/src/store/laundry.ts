import {create} from 'zustand';
import {apiClient} from '../lib/api-client';

interface LaundryCycle {
  id: string;
  name: string;
  description?: string;
  status: 'open' | 'scheduled' | 'in_progress' | 'completed';
  start_date: string;
  end_date: string;
  total_requests: number;
  completed_requests: number;
  created_at: string;
}

interface LaundryState {
  laundryCycles: LaundryCycle[];
  currentCycle: LaundryCycle | null;
  loading: boolean;
  error: string | null;
  fetchLaundryCycles: (statuses: string[]) => Promise<void>;
  fetchLaundryCycle: (cycleId: string) => Promise<void>;
  clearError: () => void;
}

export const useLaundryStore = create<LaundryState>((set, get) => ({
  laundryCycles: [],
  currentCycle: null,
  loading: false,
  error: null,

  fetchLaundryCycles: async (statuses: string[]) => {
    set({loading: true, error: null});
    try {
      const statusQuery = statuses.join(',');
      const response = await apiClient.get(`/api/v1/laundry/cycles?status=${statusQuery}`);
      set({
        laundryCycles: response.data.data || [],
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch laundry cycles',
        loading: false,
      });
    }
  },

  fetchLaundryCycle: async (cycleId: string) => {
    set({loading: true, error: null});
    try {
      const response = await apiClient.get(`/api/v1/laundry/cycles/${cycleId}`);
      set({
        currentCycle: response.data.data,
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch laundry cycle',
        loading: false,
      });
    }
  },

  clearError: () => set({error: null}),
}));
