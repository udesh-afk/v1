import { create } from 'zustand';
import httpClient from '../utils/http';
import { useOfflineQueue } from './offlineQueue';
import { API_BASE } from '../lib/api';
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
  room_id: number;
  room: string;
  counts: {
    total: number;
    present: number;
    absent: number;
    unmarked: number;
  };
  percent_complete: number;
}

export type Mark = 'present' | 'absent' | null;

export interface Student {
  student_id: number;
  name: string;
  mark: Mark;
  leave: boolean;
  uid_masked: string;
}

export interface RoomRoster {
  room: string;
  students: Student[];
}

export interface SessionHistoryItem {
  id: number;
  date: string;
  hostel_id: number;
  status: 'scheduled' | 'active' | 'closed';
  total_rooms: number;
  completed_rooms: number;
  attendance_percentage: number;
  counts: {
    total: number;
    present: number;
    absent: number;
    unmarked: number;
  };
}

interface WardenStore {
  // State
  session: AttendanceSession | null;
  rooms: Room[];
  roster: Record<number, RoomRoster>;
  sessionHistory: SessionHistoryItem[];
  
  // Loading states
  loading: {
    session: boolean;
    rooms: boolean;
    roster: boolean;
    marking: boolean;
    submitting: boolean;
  };
  
  error: string | null;
  
  // Actions
  loadToday: () => Promise<void>;
  loadRooms: (sessionId: number) => Promise<void>;
  loadRoster: (sessionId: number, roomId: number) => Promise<void>;
  mark: (sessionId: number, roomId: number, studentId: number, mark: 'present' | 'absent') => Promise<void>;
  submit: (sessionId: number, roomId: number) => Promise<boolean>;
  loadSessionHistory: (days?: number) => Promise<void>;
  loadSpecificSession: (sessionId: number) => Promise<void>;
  clearError: () => void;
}

export const useWarden = create<WardenStore>((set, get) => ({
  // Initial state
  session: null,
  rooms: [],
  roster: {},
  sessionHistory: [],
  
  loading: {
    session: false,
    rooms: false,
    roster: false,
    marking: false,
    submitting: false,
  },
  
  error: null,

  // Actions
  loadToday: async () => {
    set(state => ({ 
      loading: { ...state.loading, session: true },
      error: null 
    }));

    try {
      const response = await httpClient.get('/attendance/session/today');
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

  loadRooms: async (sessionId: number) => {
    set(state => ({ 
      loading: { ...state.loading, rooms: true },
      error: null 
    }));

    try {
      const response = await httpClient.get(`/attendance/sessions/${sessionId}/rooms`);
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

  loadRoster: async (sessionId: number, roomId: number) => {
    set(state => ({ 
      loading: { ...state.loading, roster: true },
      error: null 
    }));

    try {
      const response = await httpClient.get(`/attendance/sessions/${sessionId}/rooms/${roomId}/roster`);
      set(state => ({ 
        roster: { ...state.roster, [roomId]: response.data.data || null },
        loading: { ...state.loading, roster: false }
      }));
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load room roster',
        loading: { ...get().loading, roster: false }
      });
    }
  },

  mark: async (sessionId: number, roomId: number, studentId: number, mark: 'present' | 'absent') => {
    set(state => ({ 
      loading: { ...state.loading, marking: true },
      error: null 
    }));

    try {
      const token = await AsyncStorage.getItem('auth_token');
      // Stable idempotency key with mark payload to avoid collisions when changing marks
      const now = new Date();
      const minuteKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;
      const idempotencyKey = `mark-${sessionId}-${roomId}-${studentId}-${mark}-${minuteKey}`;
      
      const payload = {
        student_id: studentId,
        mark,
        idempotency_key: idempotencyKey,
      };

      // Try to mark directly if online
      try {
        const response = await httpClient.post(
          `/attendance/sessions/${sessionId}/rooms/${roomId}/mark`,
          payload
        );
        
        set(state => ({ 
          loading: { ...state.loading, marking: false }
        }));
        
        // Update local state optimistically
        if (response.data.ok) {
          const roster = get().roster[roomId];
          if (roster) {
            const updatedStudents = roster.students.map(student =>
              student.student_id === studentId 
                ? { ...student, mark }
                : student
            );
            
            set(state => ({
              roster: {
                ...state.roster,
                [roomId]: { ...roster, students: updatedStudents }
              }
            }));
          }
        }
        
      } catch (networkError) {
        // If network fails, queue for offline retry
        const offlineQueue = useOfflineQueue.getState();
        await offlineQueue.enqueue({
          method: 'POST',
          url: `${API_BASE}/api/v1/attendance/sessions/${sessionId}/rooms/${roomId}/mark`,
          body: payload,
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Idempotency-Key': idempotencyKey,
          },
          description: `Mark ${mark} for student ${studentId}`,
        });
        
        // Update local state optimistically even for offline
        const roster = get().roster[roomId];
        if (roster) {
          const updatedStudents = roster.students.map(student =>
            student.student_id === studentId 
              ? { ...student, mark }
              : student
          );
          
          set(state => ({
            roster: {
              ...state.roster,
              [roomId]: { ...roster, students: updatedStudents }
            }
          }));
        }
        
        set(state => ({ 
          loading: { ...state.loading, marking: false }
        }));
      }
      
    } catch (error: any) {
      set({ 
        error: error.message || 'Failed to mark attendance',
        loading: { ...get().loading, marking: false }
      });
    }
  },

  submit: async (sessionId: number, roomId: number) => {
    set(state => ({ 
      loading: { ...state.loading, submitting: true },
      error: null 
    }));

    try {
      const response = await httpClient.post(`/attendance/sessions/${sessionId}/rooms/${roomId}/submit`);
      
      set(state => ({ 
        loading: { ...state.loading, submitting: false }
      }));
      
      return response.data.ok;
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to submit attendance',
        loading: { ...get().loading, submitting: false }
      });
      return false;
    }
  },

  loadSessionHistory: async (days: number = 7) => {
    set(state => ({ 
      loading: { ...state.loading, session: true },
      error: null 
    }));

    try {
      const response = await httpClient.get(`/attendance/sessions/history?days=${days}`);
      set({ 
        sessionHistory: response.data.data || [],
        loading: { ...get().loading, session: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load session history',
        loading: { ...get().loading, session: false }
      });
    }
  },

  loadSpecificSession: async (sessionId: number) => {
    set(state => ({ 
      loading: { ...state.loading, session: true },
      error: null 
    }));

    try {
      const response = await httpClient.get(`/attendance/sessions/${sessionId}`);
      set({ 
        session: response.data.data || null,
        loading: { ...get().loading, session: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load session',
        loading: { ...get().loading, session: false }
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
