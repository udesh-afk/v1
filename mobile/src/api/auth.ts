import { api, ApiError } from '../lib/api-client';

type LoginResponse = {
  data: {
    token: string;
    user: {
      id: string;
      name: string;
      email: string;
      phone?: string;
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

export type SendOtpPayload = {
  phone: string;
  device_name: string;
};

export type VerifyOtpPayload = {
  phone: string;
  otp: string;
  device_name: string;
};

export type SendOtpResponse = {
  data: {
    message: string;
    expires_in: number;
    otp?: string; // Only in development
  };
};

export async function login(payload: LoginPayload): Promise<LoginResponse['data']> {
  try {
    const response = await api.post<LoginResponse>('/auth/login', payload);
    await api.setAuthToken(response.data.data.token);
    return response.data.data;
  } catch (error) {
    await api.clearAuthToken();
    throw error as ApiError;
  }
}

export async function sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse['data']> {
  try {
    const response = await api.post<SendOtpResponse>('/auth/send-otp', payload);
    return response.data.data;
  } catch (error) {
    throw error as ApiError;
  }
}

export async function verifyOtp(payload: VerifyOtpPayload): Promise<LoginResponse['data']> {
  try {
    const response = await api.post<LoginResponse>('/auth/verify-otp', payload);
    await api.setAuthToken(response.data.data.token);
    return response.data.data;
  } catch (error) {
    await api.clearAuthToken();
    throw error as ApiError;
  }
}

export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } finally {
    await api.clearAuthToken();
  }
}

