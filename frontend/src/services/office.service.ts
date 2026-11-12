import { apiClient } from '@/lib/api-client';
import { Office, ApiResponse } from '@/types';

export const officeService = {
  async getOffices(): Promise<Office[]> {
    const res = await apiClient.get<ApiResponse<Office[]>>('/offices');
    return res.data.data || [];
  },

  async createOffice(name: string): Promise<Office> {
    const res = await apiClient.post<ApiResponse<Office>>('/offices', { name });
    return res.data.data!;
  },

  async updateOffice(id: string, name: string): Promise<Office> {
    const res = await apiClient.patch<ApiResponse<Office>>(`/offices/${id}`, {
      name,
    });
    return res.data.data!;
  },

  async deleteOffice(id: string): Promise<void> {
    await apiClient.delete(`/offices/${id}`);
  },
};

