import client from './client';

export type Hostel = {
  id: string;
  name: string;
  code: string;
  gender_mode: string;
  campus_id: string;
  tenant_id: string;
};

type PaginatedHostels = {
  data: Hostel[];
};

export async function fetchHostels(params?: { campusId?: string }): Promise<Hostel[]> {
  const response = await client.get<PaginatedHostels>('/hostels', {
    params: params?.campusId ? { campus_id: params.campusId } : undefined,
  });

  return response.data.data;
}

