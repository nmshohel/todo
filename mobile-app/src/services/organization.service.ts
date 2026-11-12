import { apiClient } from './api-client';
import { Organization, ApiResponse } from '@/types';

export const organizationService = {
  async getOrganizations(): Promise<Organization[]> {
    const res = await apiClient.get<ApiResponse<Organization[]>>('/organizations');
    return res.data.data || [];
  },

  async createOrganization(name: string): Promise<Organization> {
    const res = await apiClient.post<ApiResponse<Organization>>('/organizations', { name });
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to create organization');
    }
    return res.data.data;
  },

  async updateOrganization(id: string, name: string): Promise<Organization> {
    const res = await apiClient.patch<ApiResponse<Organization>>(`/organizations/${id}`, { name });
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update organization');
    }
    return res.data.data;
  },

  async deleteOrganization(id: string): Promise<void> {
    await apiClient.delete(`/organizations/${id}`);
  },
};

