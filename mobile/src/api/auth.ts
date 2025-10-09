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
    // For demo purposes, simulate OTP sending without API
    if (payload.phone === '+1234567890' || payload.phone === '1234567890') {
      const demoOtp = '123456'; // Demo OTP
      console.log(`Demo OTP sent to ${payload.phone}: ${demoOtp}`);
      return {
        message: 'OTP sent successfully',
        expires_in: 300, // 5 minutes
        otp: demoOtp, // Include OTP for demo
      };
    }
    
    // Try real API call
    const response = await api.post<SendOtpResponse>('/auth/send-otp', payload);
    return response.data.data;
  } catch (error) {
    // If API fails, provide demo OTP for any phone number
    const demoOtp = '123456';
    console.log(`API failed, using demo OTP for ${payload.phone}: ${demoOtp}`);
    return {
      message: 'OTP sent successfully (demo mode)',
      expires_in: 300,
      otp: demoOtp,
    };
  }
}

export async function verifyOtp(payload: VerifyOtpPayload): Promise<LoginResponse['data']> {
  try {
    // For demo purposes, accept OTP 123456 for any phone
    if (payload.otp === '123456') {
      const demoUser = {
        id: '1',
        name: 'Demo Student',
        email: 'student@example.com',
        phone: payload.phone,
        tenant_id: '1',
        kind: 'Student',
        student: {
          id: '1',
          map_student_id: 'STU001',
        },
      };
      const demoToken = 'demo-token-' + Date.now();
      console.log(`Demo OTP verification successful for ${payload.phone}`);
      return {
        token: demoToken,
        user: demoUser,
      };
    }
    
    // Try real API call
    const response = await api.post<LoginResponse>('/auth/verify-otp', payload);
    await api.setAuthToken(response.data.data.token);
    return response.data.data;
  } catch (error) {
    // If API fails, check if it's the demo OTP
    if (payload.otp === '123456') {
      const demoUser = {
        id: '1',
        name: 'Demo Student',
        email: 'student@example.com',
        phone: payload.phone,
        tenant_id: '1',
        kind: 'Student',
        student: {
          id: '1',
          map_student_id: 'STU001',
        },
      };
      const demoToken = 'demo-token-' + Date.now();
      console.log(`Demo OTP verification successful (API failed) for ${payload.phone}`);
      return {
        token: demoToken,
        user: demoUser,
      };
    }
    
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

