import { apiRequest } from './client';

export type OutPassStatus = 'pending' | 'approved' | 'declined' | 'expired' | 'cancelled';
export type OutPassReason = 'normal' | 'leave' | 'sick';

export type OutPass = {
  id: string;
  tenant_id: string;
  student_id: string;
  hostel_id: string;
  reason: OutPassReason;
  overnight: boolean;
  status: OutPassStatus;
  requested_at: string;
  decided_at: string | null;
  valid_until: string;
  note?: string | null;
};

export type PaginatedResponse<T> = {
  data: T[];
  meta?: {
    current_page: number;
    per_page: number;
    total: number;
  };
};

export type CreateOutPassPayload = {
  hostel_id: string;
  reason: OutPassReason;
  overnight: boolean;
  valid_until: string;
  note?: string;
};

export async function fetchOutPasses(page = 1): Promise<PaginatedResponse<OutPass>> {
  return apiRequest(`/outpasses?page=${page}`);
}

export async function createOutPass(payload: CreateOutPassPayload, idempotencyKey: string): Promise<OutPass> {
  return apiRequest('/outpasses', {
    method: 'POST',
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
    body: payload,
  });
}

export async function cancelOutPass(outPassId: string): Promise<OutPass> {
  return apiRequest(`/outpasses/${outPassId}/cancel`, { method: 'POST' });
}
