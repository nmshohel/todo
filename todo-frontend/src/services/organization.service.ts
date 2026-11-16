import { apiClient } from '@/lib/api-client';
import { Organization, ApiResponse } from '@/types';

export const organizationService = {
  async getOrganizations(): Promise<Organization[]> {
    const res = await apiClient.get<ApiResponse<Organization[]>>('/organizations');
    return res.data.data || [];
  },

  async createOrganization(name: string): Promise<Organization> {
    const res = await apiClient.post<ApiResponse<Organization>>('/organizations', {
      name,
    });
    return res.data.data!;
  },

  async updateOrganization(id: string, name: string): Promise<Organization> {
    const res = await apiClient.patch<ApiResponse<Organization>>(
      `/organizations/${id}`,
      { name }
    );
    return res.data.data!;
  },

  async deleteOrganization(id: string): Promise<void> {
    await apiClient.delete(`/organizations/${id}`);
  },
};

