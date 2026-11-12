import { apiClient } from '@/lib/api-client';
import { DashboardSummary, ApiResponse } from '@/types';

export const dashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    const res = await apiClient.get<ApiResponse<DashboardSummary>>(
      '/dashboard/summary'
    );
    return res.data.data!;
  },
};

