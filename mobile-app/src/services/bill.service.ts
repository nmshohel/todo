import { apiClient } from './api-client';
import { Bill, BillStatus, BillQueryParams, ApiResponse } from '@/types';

export interface CreateBillPayload {
  date: string;
  office: string;
  userName: string;
  description: string;
  amount: number;
  organization: string;
  status: BillStatus;
  comments?: string;
}

export interface UpdateBillPayload {
  date?: string;
  office?: string;
  userName?: string;
  description?: string;
  amount?: number;
  organization?: string;
  status?: BillStatus;
  comments?: string;
}

export const billService = {
  async getBills(params?: BillQueryParams): Promise<Bill[]> {
    const res = await apiClient.get<ApiResponse<any>>('/bills', { params });
    const data = res.data.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray(data.bills)) {
      return data.bills;
    }
    return [];
  },

  async getBillById(id: string): Promise<Bill> {
    const res = await apiClient.get<ApiResponse<Bill>>(`/bills/${id}`);
    if (!res.data.data) {
      throw new Error(res.data.message || 'Bill not found');
    }
    return res.data.data;
  },

  async createBill(data: CreateBillPayload): Promise<Bill> {
    const res = await apiClient.post<ApiResponse<Bill>>('/bills', data);
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to create bill');
    }
    return res.data.data;
  },

  async updateBill(id: string, data: UpdateBillPayload): Promise<Bill> {
    const res = await apiClient.patch<ApiResponse<Bill>>(`/bills/${id}`, data);
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update bill');
    }
    return res.data.data;
  },

  async updateBillStatus(id: string, status: BillStatus): Promise<Bill> {
    const res = await apiClient.patch<ApiResponse<Bill>>(`/bills/${id}/status`, {
      status,
    });
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update bill status');
    }
    return res.data.data;
  },

  async deleteBill(id: string): Promise<void> {
    await apiClient.delete(`/bills/${id}`);
  },
};
