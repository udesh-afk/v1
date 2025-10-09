import { create } from 'zustand';
import { apiClient } from '../utils/http';

export interface Ticket {
  id: string;
  tenant_id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  category: string;
  assigned_to?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  assignee?: {
    id: string;
    name: string;
    email: string;
  };
  creator?: {
    id: string;
    name: string;
    email: string;
  };
  comments?: TicketComment[];
}

export interface TicketComment {
  id: string;
  ticket_id: string;
  content: string;
  created_by: string;
  created_at: string;
  author?: {
    id: string;
    name: string;
    email: string;
  };
}

interface SupervisorStore {
  // State
  queue: Ticket[];
  ticket: Ticket | null;
  loading: {
    queue: boolean;
    ticket: boolean;
    commenting: boolean;
    updatingStatus: boolean;
    assigning: boolean;
  };
  error: string | null;

  // Actions
  loadQueue: (filter: 'my_queue' | 'unassigned') => Promise<void>;
  loadTicket: (ticketId: string) => Promise<void>;
  comment: (ticketId: string, content: string) => Promise<void>;
  setStatus: (ticketId: string, status: 'open' | 'in_progress' | 'resolved' | 'closed') => Promise<void>;
  assignSelf: (ticketId: string) => Promise<void>;
  clearError: () => void;
}

export const useSupervisorStore = create<SupervisorStore>((set, get) => ({
  // Initial state
  queue: [],
  ticket: null,
  loading: {
    queue: false,
    ticket: false,
    commenting: false,
    updatingStatus: false,
    assigning: false,
  },
  error: null,

  // Actions
  loadQueue: async (filter: 'my_queue' | 'unassigned') => {
    set(state => ({ 
      loading: { ...state.loading, queue: true },
      error: null 
    }));

    try {
      let endpoint = '/tickets';
      const params = new URLSearchParams();
      
      if (filter === 'my_queue') {
        params.append('status', 'open,in_progress');
        params.append('assignee', 'me');
      } else if (filter === 'unassigned') {
        params.append('status', 'open');
        params.append('assignee', 'unassigned');
      }

      if (params.toString()) {
        endpoint += `?${params.toString()}`;
      }

      const response = await apiClient.get(endpoint);
      set({ 
        queue: response.data.data || [],
        loading: { ...get().loading, queue: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load tickets',
        loading: { ...get().loading, queue: false }
      });
    }
  },

  loadTicket: async (ticketId: string) => {
    set(state => ({ 
      loading: { ...state.loading, ticket: true },
      error: null 
    }));

    try {
      const response = await apiClient.get(`/tickets/${ticketId}`);
      set({ 
        ticket: response.data.data || null,
        loading: { ...get().loading, ticket: false }
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to load ticket',
        loading: { ...get().loading, ticket: false }
      });
    }
  },

  comment: async (ticketId: string, content: string) => {
    set(state => ({ 
      loading: { ...state.loading, commenting: true },
      error: null 
    }));

    try {
      await apiClient.post(`/tickets/${ticketId}/comments`, { content });
      
      // Reload ticket to get updated comments
      await get().loadTicket(ticketId);
      
      set({ loading: { ...get().loading, commenting: false } });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to add comment',
        loading: { ...get().loading, commenting: false }
      });
    }
  },

  setStatus: async (ticketId: string, status: 'open' | 'in_progress' | 'resolved' | 'closed') => {
    set(state => ({ 
      loading: { ...state.loading, updatingStatus: true },
      error: null 
    }));

    try {
      await apiClient.post(`/tickets/${ticketId}/status`, { status });
      
      // Update the ticket in the queue and current ticket
      set(state => ({
        queue: state.queue.map(ticket => 
          ticket.id === ticketId ? { ...ticket, status } : ticket
        ),
        ticket: state.ticket?.id === ticketId ? { ...state.ticket, status } : state.ticket,
        loading: { ...state.loading, updatingStatus: false }
      }));
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to update status',
        loading: { ...get().loading, updatingStatus: false }
      });
    }
  },

  assignSelf: async (ticketId: string) => {
    set(state => ({ 
      loading: { ...state.loading, assigning: true },
      error: null 
    }));

    try {
      await apiClient.post(`/tickets/${ticketId}/assign`, { assign_to: 'me' });
      
      // Reload ticket to get updated assignment
      await get().loadTicket(ticketId);
      
      set({ loading: { ...get().loading, assigning: false } });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to assign ticket',
        loading: { ...get().loading, assigning: false }
      });
    }
  },

  clearError: () => set({ error: null }),
}));
