import { create } from 'zustand';
import { apiClient } from '../utils/http';
import { API_BASE } from '../lib/api';
import { useOfflineQueue, queueAttendanceMark } from './offlineQueue';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AttendanceSession {
  id: number;
  hostel_id: number;
  date: string;
  window: {
    start: string;
    end: string;
  };
  status: 'scheduled' | 'active' | 'closed';
  counts: {
    total: number;
    present: number;
    absent: number;
    unmarked: number;
  };
}

export interface Room {
  id: string;
  number: string;
  hostel_id: string;
  capacity: number;
  room_type: string;
  beds?: Array<{
    id: string;
    code: string;
    status: 'available' | 'occupied';
    student?: {
      id: string;
      student_uid: string;
      user: {
        name: string;
        email: string;
      };
    };
  }>;
}

export interface RoomRoster {
  room_id: string;
  room_number: string;
  marks: Array<{
    student_id: string;
    student_name: string;
    student_uid: string;
    status: 'present' | 'absent' | 'leave';
    marked_at?: string;
    marked_by?: string;
  }>;
  submitted: boolean;
  submitted_at?: string;
  submitted_by?: string;
}

export interface SessionHistoryItem {
  id: string;
  date: string;
  status: 'open' | 'closed';
  total_rooms: number;
  completed_rooms: number;
  attendance_percentage: number;
}

type StudentRow = { student_id:number; name:string; map_student_id:string; status:'present'|'absent'|'leave'|null };

interface WardenStore {
  // State
  session: AttendanceSession | null;
  rooms: Room[];
  roster: RoomRoster | null;
  sessionHistory: SessionHistoryItem[];
  roster: Record<number, StudentRow[]>; // by roomId
  loading: {
    session: boolean;
    rooms: boolean;
    roster: boolean;
    marking: boolean;
    submitting: boolean;
    sessionHistory: boolean;
  };
  error: string | null;

  // Actions
  loadToday: () => Promise<void>;
  loadRooms: (sessionId: string) => Promise<void>;
  loadRoster: (sessionId: string, roomId: string) => Promise<void>;
  loadRoomRoster: (sessionId: number, roomId: number) => Promise<void>;
  mark: (sessionId: string, roomId: string, studentId: string, status: 'present' | 'absent' | 'leave') => Promise<void>;
  markStudent: (sessionId: number, roomId: number, studentId: number, status: StudentRow['status']) => Promise<void>;
  submitRoom: (sessionId: string, roomId: string) => Promise<void>;
  fetchSessionHistory: (range: string) => Promise<void>;
  clearError: () => void;
}

export const useWardenStore = create<WardenStore>((set, get) => ({
  // Initial state
  session: null,
  rooms: [],
  roster: null,
  sessionHistory: [],
  roster: {},
  loading: {
    session: false,
    rooms: false,
    roster: false,
    marking: false,
    submitting: false,
    sessionHistory: false,
  },
  error: null,

  // Actions
  loadToday: async () => {
    set(state => ({ 
      loading: { ...state.loading, session: true },
      error: null 
    }));

    try {
      const response = await apiClient.get('/attendance/session/today');
      set({ 
        session: response.data.data || null,
        loading: { ...get().loading, session: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load today\'s session',
        loading: { ...get().loading, session: false }
      });
    }
  },

  loadRooms: async (sessionId: string) => {
    set(state => ({ 
      loading: { ...state.loading, rooms: true },
      error: null 
    }));

    try {
      const response = await apiClient.get(`/attendance/sessions/${sessionId}/rooms`);
      set({ 
        rooms: response.data.data || [],
        loading: { ...get().loading, rooms: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load rooms',
        loading: { ...get().loading, rooms: false }
      });
    }
  },

  loadRoster: async (sessionId: string, roomId: string) => {
    set(state => ({ 
      loading: { ...state.loading, roster: true },
      error: null 
    }));

    try {
      const response = await apiClient.get(`/attendance/sessions/${sessionId}/rooms/${roomId}`);
      set({ 
        roster: response.data.data || null,
        loading: { ...get().loading, roster: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load room roster',
        loading: { ...get().loading, roster: false }
      });
    }
  },

  mark: async (sessionId: string, roomId: string, studentId: string, status: 'present' | 'absent' | 'leave') => {
    set(state => ({ 
      loading: { ...state.loading, marking: true },
      error: null 
    }));

    try {
      await apiClient.post(`/attendance/sessions/${sessionId}/rooms/${roomId}/mark`, {
        student_id: studentId,
        status: status,
      });

      // Reload roster to get updated marks
      await get().loadRoster(sessionId, roomId);
      
      set({ loading: { ...get().loading, marking: false } });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to mark attendance',
        loading: { ...get().loading, marking: false }
      });
    }
  },

  submitRoom: async (sessionId: string, roomId: string) => {
    set(state => ({ 
      loading: { ...state.loading, submitting: true },
      error: null 
    }));

    try {
      await apiClient.post(`/attendance/sessions/${sessionId}/rooms/${roomId}/submit`);

      // Reload roster to get updated submission status
      await get().loadRoster(sessionId, roomId);
      
      set({ loading: { ...get().loading, submitting: false } });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to submit room',
        loading: { ...get().loading, submitting: false }
      });
    }
  },

  fetchSessionHistory: async (range: string) => {
    set(state => ({ 
      loading: { ...state.loading, sessionHistory: true },
      error: null 
    }));

    try {
      const response = await apiClient.get(`/attendance/sessions?range=${range}`);
      set({ 
        sessionHistory: response.data.data || [],
        loading: { ...get().loading, sessionHistory: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load session history',
        loading: { ...get().loading, sessionHistory: false }
      });
    }
  },

  loadRoomRoster: async (sid, rid) => {
    set({ loading: { ...get().loading, roster: true } });
    const res = await fetch(`${API_BASE}/api/v1/attendance/sessions/${sid}/rooms/${rid}`, {
      headers: { Authorization:`Bearer ${globalThis.TOKEN}` }
    });
    const data = await res.json(); // { students: [{student_id,name,map_student_id,status}] }
    set(s => ({ loading:{ ...s.loading, roster:false }, roster: { ...s.roster, [rid]: data.students }}));
  },
  markStudent: async (sid, rid, studentId, status) => {
    const key = `${sid}:${rid}`;
    set(s => ({
      roster: {
        ...s.roster,
        [rid]: (s.roster[rid]||[]).map(st => st.student_id===studentId ? {...st, status} : st)
      }
    }));
    await fetch(`${API_BASE}/api/v1/attendance/sessions/${sid}/rooms/${rid}/mark`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', Authorization:`Bearer ${globalThis.TOKEN}` },
      body: JSON.stringify({ student_id: studentId, status })
    });
  },

  clearError: () => set({ error: null }),
}));
