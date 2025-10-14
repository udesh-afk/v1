import client from './client';

export type Campus = {
  id: string;
  name: string;
  code: string;
};

type PaginatedCampuses = {
  data: Campus[];
};

export async function fetchCampuses(): Promise<Campus[]> {
  const response = await client.get<PaginatedCampuses>('/campuses');
  return response.data.data;
}

