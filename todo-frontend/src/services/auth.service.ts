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

export const authService = {
  async register(data: RegisterPayload): Promise<User> {
    const res = await apiClient.post<ApiResponse<User>>('/auth/register', data);
    return res.data.data!;
  },

  async login(data: LoginPayload): Promise<User> {
    const res = await apiClient.post<ApiResponse<User>>('/auth/login', data);
    return res.data.data!;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    return res.data.data!;
  },
};

