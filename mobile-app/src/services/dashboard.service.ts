import { apiClient } from './api-client';
import { DashboardSummary, ApiResponse } from '@/types';

export const dashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    const res = await apiClient.get<ApiResponse<DashboardSummary>>('/dashboard/summary');
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to load dashboard summary');
    }
    return res.data.data;
  },
};

