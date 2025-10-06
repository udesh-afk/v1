import { create } from 'zustand';
import { apiClient } from '../utils/http';

export interface OutPass {
  id: string;
  tenant_id: string;
  student_id: string;
  hostel_id: string;
  reason: 'normal' | 'leave' | 'sick';
  overnight: boolean;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  requested_at: string;
  valid_until: string;
  decided_at?: string;
  decision_by?: string;
  note?: string;
  student?: {
    user: {
      name: string;
      email: string;
    };
  };
  hostel?: {
    name: string;
  };
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  status: 'draft' | 'published' | 'archived';
  publish_at: string;
  expires_at?: string;
  audience: string;
  attachments?: Array<{
    id: string;
    filename: string;
    url: string;
  }>;
}

interface StudentStore {
  // State
  outpasses: OutPass[];
  notices: Notice[];
  loading: {
    outpasses: boolean;
    notices: boolean;
    creating: boolean;
  };
  error: string | null;

  // Actions
  loadOutpasses: () => Promise<void>;
  createOutpass: (data: { reason: string; overnight: boolean; note?: string }) => Promise<OutPass | null>;
  loadNotices: () => Promise<void>;
  clearError: () => void;
}

export const useStudentStore = create<StudentStore>((set, get) => ({
  // Initial state
  outpasses: [],
  notices: [],
  loading: {
    outpasses: false,
    notices: false,
    creating: false,
  },
  error: null,

  // Actions
  loadOutpasses: async () => {
    set(state => ({ 
      loading: { ...state.loading, outpasses: true },
      error: null 
    }));

    try {
      const response = await apiClient.get('/outpasses?mine=true');
      set({ 
        outpasses: response.data.data || [],
        loading: { ...get().loading, outpasses: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load out-passes',
        loading: { ...get().loading, outpasses: false }
      });
    }
  },

  createOutpass: async (data) => {
    set(state => ({ 
      loading: { ...state.loading, creating: true },
      error: null 
    }));

    try {
      const response = await apiClient.post('/outpasses', data);
      const newOutpass = response.data.data;
      
      set(state => ({
        outpasses: [newOutpass, ...state.outpasses],
        loading: { ...state.loading, creating: false }
      }));
      
      return newOutpass;
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to create out-pass',
        loading: { ...get().loading, creating: false }
      });
      return null;
    }
  },

  loadNotices: async () => {
    set(state => ({ 
      loading: { ...state.loading, notices: true },
      error: null 
    }));

    try {
      const response = await apiClient.get('/notices?active_only=true');
      set({ 
        notices: response.data.data || [],
        loading: { ...get().loading, notices: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load notices',
        loading: { ...get().loading, notices: false }
      });
    }
  },

  clearError: () => set({ error: null }),
}));
