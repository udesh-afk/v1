import client, { setAuthToken, clearAuthToken, ApiError } from './client';

type LoginResponse = {
  data: {
    token: string;
    user: {
      id: string;
      name: string;
      email: string;
      tenant_id: string;
      kind: string;
      student: {
        id: string;
        map_student_id: string;
      } | null;
    };
  };
};

export type LoginPayload = {
  email: string;
  password: string;
  device_name: string;
};

export async function login(payload: LoginPayload): Promise<LoginResponse['data']> {
  try {
    const response = await client.post<LoginResponse>('/auth/login', payload);
    await setAuthToken(response.data.data.token);
    return response.data.data;
  } catch (error) {
    await clearAuthToken();
    throw error as ApiError;
  }
}

export async function logout(): Promise<void> {
  try {
    await client.post('/auth/logout');
  } finally {
    await clearAuthToken();
  }
}

