import httpClient, {parseApiError, ApiError} from '../utils/http';

// ============ Types ============

export interface DashboardMetrics {
  occupancy: {
    total_beds: number;
    occupied: number;
    available: number;
    percent: number;
  };
  pending_approvals: {
    count: number;
    median_age_hours: number;
  };
  incidents_today: {
    count: number;
    by_type: Record<string, number>;
  };
  late_returns_today: number;
  late_returns_7d: number;
  auto_expired_24h: number;
  hostels_summary: HostelSummary[];
}

export interface HostelSummary {
  id: number;
  name: string;
  gender: string;
  occupancy_percent: number;
  pending_approvals: number;
  open_incidents: number;
}

export interface OutPassApproval {
  id: number;
  student_id: number;
  student_name: string;
  student_room: string;
  hostel_id: number;
  hostel_name: string;
  reason: 'Normal' | 'Leave' | 'Sick';
  overnight: boolean;
  requested_at: string;
  valid_until: string;
  note?: string;
  hours_pending: number;
}

export interface Incident {
  id: number;
  type: 'LateReturn' | 'MissedAttendance' | 'EmergencyExit' | 'Security';
  status: 'open' | 'acknowledged' | 'resolved';
  hostel_id: number;
  hostel_name: string;
  student_id?: number;
  student_name?: string;
  description: string;
  opened_at: string;
  closed_at?: string;
}

export interface ApprovalDecisionPayload {
  status: 'approved' | 'declined';
  note?: string;
}

export interface HostelHealth {
  hostel_id: number;
  hostel_name: string;
  open_incidents: number;
  maintenance_pending: number;
  last_inspection?: string;
}

export interface Analytics {
  approval_turnaround: {
    avg_hours: number;
    median_hours: number;
    total_decisions: number;
  };
  incident_categories: Record<string, number>;
  occupancy_trend: {
    current: number;
    previous_month?: number;
  };
}

// ============ API Calls ============

export const getDashboard = async (): Promise<DashboardMetrics> => {
  try {
    const response = await httpClient.get<{data: DashboardMetrics}>(
      '/api/v1/rector/dashboard',
    );
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const getApprovalQueue = async (
  filters?: {
    hostel_id?: number;
    reason?: string;
    overnight?: boolean;
  },
  page: number = 1,
): Promise<{data: OutPassApproval[]; meta: any}> => {
  try {
    const response = await httpClient.get<{data: OutPassApproval[]; meta: any}>(
      '/api/v1/rector/approvals',
      {params: {...filters, page}},
    );
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const decideOutPass = async (
  id: number,
  payload: ApprovalDecisionPayload,
): Promise<void> => {
  try {
    await httpClient.patch(`/api/v1/outpasses/${id}`, payload);
  } catch (error) {
    throw parseApiError(error);
  }
};

export const getIncidents = async (
  filters?: {
    hostel_id?: number;
    type?: string;
    status?: string;
  },
  page: number = 1,
): Promise<{data: Incident[]; meta: any}> => {
  try {
    const response = await httpClient.get<{data: Incident[]; meta: any}>(
      '/api/v1/rector/incidents',
      {params: {...filters, page}},
    );
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const addIncidentNote = async (
  id: number,
  note: string,
): Promise<void> => {
  try {
    await httpClient.post(`/api/v1/incidents/${id}/notes`, {note});
  } catch (error) {
    throw parseApiError(error);
  }
};

export const getHostelHealth = async (): Promise<HostelHealth[]> => {
  try {
    const response = await httpClient.get<{data: HostelHealth[]}>(
      '/api/v1/rector/hostels/health',
    );
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const getAnalytics = async (): Promise<Analytics> => {
  try {
    const response = await httpClient.get<{data: Analytics}>(
      '/api/v1/rector/analytics',
    );
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

