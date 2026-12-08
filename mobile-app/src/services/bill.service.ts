import { apiClient } from './api-client';
import {
  Bill,
  BillStatus,
  BillQueryParams,
  LedgerQueryParams,
  OrganizationLedgerResponse,
  PaginationMeta,
  ApiResponse,
} from '@/types';

export interface CreateBillPayload {
  date: string;
  office: string;
  userName: string;
  description: string;
  amount: number;
  paidAmount?: number;
  paidDate?: string | null;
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
  paidAmount?: number;
  paidDate?: string | null;
  organization?: string;
  status?: BillStatus;
  comments?: string;
}

export const billService = {
  async getBillsPaginated(params?: BillQueryParams): Promise<{
    bills: Bill[];
    meta: PaginationMeta;
  }> {
    const res = await apiClient.get<ApiResponse<Bill[]>>('/bills', { params });
    const bills = Array.isArray(res.data.data) ? res.data.data : [];
    const meta: PaginationMeta = res.data.meta || {
      page: params?.page || 1,
      limit: params?.limit || 10,
      total: bills.length,
      totalPages: 1,
    };
    return { bills, meta };
  },

  async getBills(params?: BillQueryParams): Promise<Bill[]> {
    const { bills } = await this.getBillsPaginated(params);
    return bills;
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
    const res = await apiClient.patch<ApiResponse<Bill>>(
      `/bills/${id}/status`,
      {
        status,
      }
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update bill status');
    }
    return res.data.data;
  },

  async archiveBill(id: string): Promise<Bill> {
    const res = await apiClient.patch<ApiResponse<Bill>>(
      `/bills/${id}/archive`
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to archive bill');
    }
    return res.data.data;
  },

  async unarchiveBill(id: string): Promise<Bill> {
    const res = await apiClient.patch<ApiResponse<Bill>>(
      `/bills/${id}/unarchive`
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to restore bill');
    }
    return res.data.data;
  },

  async getOrganizationLedger(
    params: LedgerQueryParams
  ): Promise<OrganizationLedgerResponse> {
    const res = await apiClient.get<ApiResponse<OrganizationLedgerResponse>>(
      '/bills/ledger',
      { params }
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to load organization ledger');
    }
    return res.data.data;
  },

  async deleteBill(id: string): Promise<void> {
    await apiClient.delete(`/bills/${id}`);
  },
};
