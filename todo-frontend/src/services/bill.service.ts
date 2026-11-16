import { apiClient } from '@/lib/api-client';
import { Bill, BillStatus, ApiResponse } from '@/types';

export interface BillQueryParams {
  status?: BillStatus;
  office?: string;
  organization?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateBillPayload {
  date: string;
  office: string;
  userName: string;
  description: string;
  amount: number;
  organization: string;
  status?: BillStatus;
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
  async getBills(params?: BillQueryParams): Promise<{
    bills: Bill[];
    meta?: { page?: number; limit?: number; total?: number; totalPages?: number };
  }> {
    const res = await apiClient.get<ApiResponse<Bill[]>>('/bills', { params });
    return {
      bills: res.data.data || [],
      meta: res.data.meta,
    };
  },

  async getBillById(id: string): Promise<Bill> {
    const res = await apiClient.get<ApiResponse<Bill>>(`/bills/${id}`);
    return res.data.data!;
  },

  async createBill(data: CreateBillPayload): Promise<Bill> {
    const res = await apiClient.post<ApiResponse<Bill>>('/bills', data);
    return res.data.data!;
  },

  async updateBill(id: string, data: UpdateBillPayload): Promise<Bill> {
    const res = await apiClient.patch<ApiResponse<Bill>>(`/bills/${id}`, data);
    return res.data.data!;
  },

  async updateBillStatus(id: string, status: BillStatus): Promise<Bill> {
    const res = await apiClient.patch<ApiResponse<Bill>>(`/bills/${id}/status`, {
      status,
    });
    return res.data.data!;
  },

  async deleteBill(id: string): Promise<void> {
    await apiClient.delete(`/bills/${id}`);
  },
};

