import { apiClient } from './api-client';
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
  async register(data: RegisterPayload): Promise<{ user: User; token: string }> {
    const res = await apiClient.post<ApiResponse<AuthResponseData>>('/auth/register', data);
    const respData = res.data.data;
    if (!respData) {
      throw new Error(res.data.message || 'Registration failed');
    }
    const { token, ...user } = respData;
    return {
      user: user as User,
      token: token || '',
    };
  },

  async login(data: LoginPayload): Promise<{ user: User; token: string }> {
    const res = await apiClient.post<ApiResponse<AuthResponseData>>('/auth/login', data);
    const respData = res.data.data;
    if (!respData) {
      throw new Error(res.data.message || 'Login failed');
    }
    const { token, ...user } = respData;
    return {
      user: user as User,
      token: token || '',
    };
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore network failure on logout
    }
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    if (!res.data.data) {
      throw new Error('Failed to retrieve user profile');
    }
    return res.data.data;
  },
};

