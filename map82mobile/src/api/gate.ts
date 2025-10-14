import httpClient, {parseApiError, ApiError} from '../utils/http';

export interface OutPass {
  id: number;
  student_id: number;
  start_at: string;
  return_by: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'completed';
}

export interface Visitor {
  id: number;
  name?: string;
  phone?: string;
  whom_to_meet?: string;
  within_window: boolean;
}

export interface GateOutPayload {
  student_uid?: string;
  student_id?: number;
  method: 'otp' | 'manual';
  otp_code?: string;
  note?: string;
  hostel_id?: number;
}

export interface GateInPayload {
  student_uid?: string;
  student_id?: number;
  method: 'otp' | 'manual';
  otp_code?: string;
  note?: string;
  hostel_id?: number;
}

export interface GateOutResponse {
  id: number;
  verified: boolean;
  outpass_id?: number;
}

export interface GateInResponse {
  id: number;
  late_minutes: number;
}

export interface VisitorAllowPayload {
  method: 'otp' | 'manual';
  note?: string;
  hostel_id?: number;
}

export interface VisitorDenyPayload {
  note?: string;
  hostel_id?: number;
}

export interface HeartbeatPayload {
  device_uuid: string;
  hostel_id: number;
}

export interface VisitorsResponse {
  visitors: Visitor[];
  window: {
    start: string;
    end: string;
    within_window: boolean;
  };
}

export const getOutpassesToday = async (
  hostelId?: number,
): Promise<OutPass[]> => {
  try {
    const response = await httpClient.get<OutPass[]>(
      '/api/v1/gate/outpasses/today',
      {params: hostelId ? {hostel_id: hostelId} : {}},
    );
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const postGateOut = async (
  payload: GateOutPayload,
): Promise<GateOutResponse> => {
  try {
    const response = await httpClient.post<GateOutResponse>(
      '/api/v1/gate/out',
      payload,
    );
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const postGateIn = async (
  payload: GateInPayload,
): Promise<GateInResponse> => {
  try {
    const response = await httpClient.post<GateInResponse>(
      '/api/v1/gate/in',
      payload,
    );
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const getVisitorsToday = async (
  hostelId?: number,
): Promise<VisitorsResponse> => {
  try {
    const response = await httpClient.get<VisitorsResponse>(
      '/api/v1/gate/visitors/today',
      {params: hostelId ? {hostel_id: hostelId} : {}},
    );
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const postVisitorAllow = async (
  id: number,
  payload: VisitorAllowPayload,
): Promise<{ok: boolean}> => {
  try {
    const response = await httpClient.post<{ok: boolean}>(
      `/api/v1/gate/visitors/${id}/allow`,
      payload,
    );
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const postVisitorDeny = async (
  id: number,
  payload: VisitorDenyPayload,
): Promise<{ok: boolean}> => {
  try {
    const response = await httpClient.post<{ok: boolean}>(
      `/api/v1/gate/visitors/${id}/deny`,
      payload,
    );
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

export const postHeartbeat = async (
  payload: HeartbeatPayload,
): Promise<{ok: boolean; last_seen_at: string; hostel_id: number}> => {
  try {
    const response = await httpClient.post<{
      ok: boolean;
      last_seen_at: string;
      hostel_id: number;
    }>('/api/v1/gate/devices/heartbeat', payload);
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
};

