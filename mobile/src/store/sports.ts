import {create} from 'zustand';
import {apiClient} from '../lib/api-client';

interface SportsEvent {
  id: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  location: string;
  max_participants: number;
  current_participants: number;
  status: 'active' | 'upcoming' | 'completed' | 'cancelled';
  created_at: string;
}

interface SportsState {
  sportsEvents: SportsEvent[];
  currentEvent: SportsEvent | null;
  loading: boolean;
  error: string | null;
  fetchSportsEvents: (filters: {active?: boolean}) => Promise<void>;
  fetchSportsEvent: (eventId: string) => Promise<void>;
  enrollInEvent: (eventId: string) => Promise<void>;
  clearError: () => void;
}

export const useSportsStore = create<SportsState>((set, get) => ({
  sportsEvents: [],
  currentEvent: null,
  loading: false,
  error: null,

  fetchSportsEvents: async (filters: {active?: boolean}) => {
    set({loading: true, error: null});
    try {
      const params = new URLSearchParams();
      if (filters.active) {
        params.append('active', 'true');
      }
      
      const response = await apiClient.get(`/api/v1/sports/events?${params.toString()}`);
      set({
        sportsEvents: response.data.data || [],
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch sports events',
        loading: false,
      });
    }
  },

  fetchSportsEvent: async (eventId: string) => {
    set({loading: true, error: null});
    try {
      const response = await apiClient.get(`/api/v1/sports/events/${eventId}`);
      set({
        currentEvent: response.data.data,
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch sports event',
        loading: false,
      });
    }
  },

  enrollInEvent: async (eventId: string) => {
    set({loading: true, error: null});
    try {
      await apiClient.post(`/api/v1/sports/events/${eventId}/enroll`);
      
      // Refresh the current event to get updated participant count
      const {currentEvent} = get();
      if (currentEvent && currentEvent.id === eventId) {
        await get().fetchSportsEvent(eventId);
      }
      
      set({loading: false});
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to enroll in event',
        loading: false,
      });
    }
  },

  clearError: () => set({error: null}),
}));
