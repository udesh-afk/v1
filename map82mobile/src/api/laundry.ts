import httpClient, {parseApiError, ApiError} from '../utils/http';

// Types matching backend enums
export type LaundryCycleStatus = 
  | 'scheduled' 
  | 'in_progress' 
  | 'washing' 
  | 'drying' 
  | 'ready' 
  | 'completed' 
  | 'cancelled';

export type LaundryRequestStatus = 
  | 'pending' 
  | 'scheduled' 
  | 'collected' 
  | 'washing' 
  | 'drying' 
  | 'ready' 
  | 'delivered' 
  | 'completed' 
  | 'cancelled' 
  | 'lost' 
  | 'damaged';

export interface LaundryCycle {
  id: number;
  name: string;
  description?: string;
  status: LaundryCycleStatus;
  start_date: string;
  end_date: string;
  total_requests: number;
  completed_requests: number;
  total_weight?: number;
  created_at: string;
  updated_at: string;
}

export interface LaundryRequest {
  id: number;
  student_id: number;
  cycle_id: number;
  status: LaundryRequestStatus;
  items_count: number;
  weight?: number;
  collection_notes?: string;
  delivery_notes?: string;
  photos?: string[];
  collected_at?: string;
  delivered_at?: string;
  created_at: string;
  updated_at: string;
  student?: {
    id: number;
    name: string;
    uid: string;
    room_number?: string;
  };
}

export interface UpdateCycleStatusPayload {
  status: LaundryCycleStatus;
  notes?: string;
}

export interface UpdateRequestPayload {
  items_count?: number;
  weight?: number;
  notes?: string;
}

export interface CollectRequestPayload {
  method: 'otp' | 'manual';
  otp_code?: string;
  items_count: number;
  weight?: number;
  notes?: string;
  photos?: string[];
}

export interface DeliverRequestPayload {
  method: 'otp' | 'manual';
  otp_code?: string;
  notes?: string;
}

// API Functions
export async function getLaundryCycles(statuses?: string[]): Promise<LaundryCycle[]> {
  try {
    const params = statuses && statuses.length > 0 ? `?status=${statuses.join(',')}` : '';
    const response = await httpClient.get(`/v1/laundry/cycles${params}`);
    return response.data.data || [];
  } catch (error) {
    throw parseApiError(error);
  }
}

export async function getLaundryCycle(cycleId: number): Promise<LaundryCycle> {
  try {
    const response = await httpClient.get(`/v1/laundry/cycles/${cycleId}`);
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

export async function updateCycleStatus(
  cycleId: number,
  payload: UpdateCycleStatusPayload
): Promise<LaundryCycle> {
  try {
    const response = await httpClient.put(`/v1/laundry/cycles/${cycleId}/status`, payload);
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

export async function getRequestsForCycle(cycleId: number): Promise<LaundryRequest[]> {
  try {
    const response = await httpClient.get(`/v1/laundry/requests?cycle_id=${cycleId}`);
    return response.data.data || [];
  } catch (error) {
    throw parseApiError(error);
  }
}

export async function getLaundryRequest(requestId: number): Promise<LaundryRequest> {
  try {
    const response = await httpClient.get(`/v1/laundry/requests/${requestId}`);
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

export async function updateRequestStatus(
  requestId: number,
  status: LaundryRequestStatus
): Promise<LaundryRequest> {
  try {
    const response = await httpClient.put(`/v1/laundry/requests/${requestId}/status`, {status});
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

export async function collectRequest(
  requestId: number,
  payload: CollectRequestPayload
): Promise<LaundryRequest> {
  try {
    const response = await httpClient.post(`/v1/laundry/requests/${requestId}/collect`, payload);
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

export async function deliverRequest(
  requestId: number,
  payload: DeliverRequestPayload
): Promise<LaundryRequest> {
  try {
    const response = await httpClient.post(`/v1/laundry/requests/${requestId}/deliver`, payload);
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

