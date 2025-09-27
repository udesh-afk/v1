import client from './client';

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

export type OutPassHistoryEntry = {
  from_status: string | null;
  to_status: string;
  note?: string | null;
  changed_at?: string | null;
  acted_by?: string | null;
  timeline_label?: string | null;
  timeline_description?: string | null;
};

export type OutPassDetail = OutPass & {
  student_name?: string | null;
  hostel_name?: string | null;
  histories: OutPassHistoryEntry[];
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
  const response = await client.get<PaginatedResponse<OutPass>>(`/outpasses`, {
    params: { page },
  });

  return response.data;
}

export async function createOutPass(payload: CreateOutPassPayload, idempotencyKey: string): Promise<OutPass> {
  const response = await client.post<OutPass>(
    '/outpasses',
    payload,
    {
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
    },
  );

  return response.data;
}

export async function cancelOutPass(outPassId: string): Promise<OutPass> {
  const response = await client.post<OutPass>(`/outpasses/${outPassId}/cancel`);

  return response.data;
}

export async function fetchOutPass(outPassId: string): Promise<OutPassDetail> {
  const response = await client.get<OutPassDetail>(`/outpasses/${outPassId}`);
  return response.data;
}
