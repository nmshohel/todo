import { apiClient } from '@/lib/api-client';
import { User, ApiResponse } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponseData extends User {
  token?: string;
}

export const authService = {
  async register(data: RegisterPayload): Promise<User> {
    const res = await apiClient.post<ApiResponse<AuthResponseData>>('/auth/register', data);
    const authData = res.data.data!;
    if (authData.token && typeof window !== 'undefined') {
      localStorage.setItem('token', authData.token);
      localStorage.setItem('user', JSON.stringify(authData));
    }
    return authData;
  },

  async login(data: LoginPayload): Promise<User> {
    const res = await apiClient.post<ApiResponse<AuthResponseData>>('/auth/login', data);
    const authData = res.data.data!;
    if (authData.token && typeof window !== 'undefined') {
      localStorage.setItem('token', authData.token);
      localStorage.setItem('user', JSON.stringify(authData));
    }
    return authData;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    return res.data.data!;
  },
};
