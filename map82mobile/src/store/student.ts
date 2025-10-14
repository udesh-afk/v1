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
  status: 'draft' | 'published' | 'archived' | 'scheduled';
  publish_at: string;
  published_at?: string;
  expires_at?: string;
  is_active: boolean;
  audience: string;
  channels?: string[];
  attachments?: Array<{
    id: string;
    filename: string;
    mime_type: string;
    size: number;
    download_url?: string;
  }>;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  student_uid: string;
  hostel_id?: string;
  roll_no?: string;
  program?: string;
  year_of_study?: number;
  photo_url?: string;
  hostel_name?: string;
  room_number?: string;
  bed_code?: string;
  guardian?: {
    name?: string;
    phone?: string;
    relation?: string;
  };
}

interface StudentStore {
  // State
  outpasses: OutPass[];
  notices: Notice[];
  outpassDetail: OutPass | null;
  profile: StudentProfile | null;
  loading: {
    outpasses: boolean;
    notices: boolean;
    creating: boolean;
    outpassDetail: boolean;
    profile: boolean;
  };
  error: string | null;

  // Actions
  loadOutpasses: () => Promise<void>;
  createOutpass: (data: { reason: string; overnight: boolean; note?: string }) => Promise<OutPass | null>;
  loadNotices: () => Promise<void>;
  fetchOutPass: (outpassId: string) => Promise<void>;
  fetchProfile: () => Promise<void>;
  clearError: () => void;
}

export const useStudentStore = create<StudentStore>((set, get) => ({
  // Initial state
  outpasses: [],
  notices: [],
  outpassDetail: null,
  profile: null,
  loading: {
    outpasses: false,
    notices: false,
    creating: false,
    outpassDetail: false,
    profile: false,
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

  fetchOutPass: async (outpassId: string) => {
    set(state => ({ 
      loading: { ...state.loading, outpassDetail: true },
      error: null 
    }));

    try {
      const response = await apiClient.get(`/outpasses/${outpassId}`);
      set({ 
        outpassDetail: response.data.data,
        loading: { ...get().loading, outpassDetail: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load out-pass details',
        loading: { ...get().loading, outpassDetail: false }
      });
    }
  },

  fetchProfile: async () => {
    set(state => ({ 
      loading: { ...state.loading, profile: true },
      error: null 
    }));

    try {
      const response = await apiClient.get('/me/profile');
      set({ 
        profile: response.data.data,
        loading: { ...get().loading, profile: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load profile',
        loading: { ...get().loading, profile: false }
      });
    }
  },

  clearError: () => set({ error: null }),
}));
