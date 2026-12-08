export interface User {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export type TodoStatus = 'Pending' | 'Ongoing' | 'Done';

export interface Todo {
  _id: string;
  title: string;
  description?: string;
  status: TodoStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Office {
  _id: string;
  name: string;
  normalizedName: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  _id: string;
  name: string;
  normalizedName: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type BillStatus =
  | 'Note Not Given'
  | 'Note Initiate'
  | 'Note Approved'
  | 'Bill Submit To Accounts'
  | 'Bill Paid';

export interface Bill {
  _id: string;
  date: string;
  office: Office;
  userName: string;
  description: string;
  amountPaisa: number;
  paidAmountPaisa?: number;
  paidDate?: string | null;
  organization: Organization;
  status: BillStatus;
  billNumber?: number;
  isArchived?: boolean;
  archivedAt?: string | null;
  comments?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerEntry extends Bill {
  paidAmountPaisa: number;
  dueAmountPaisa: number;
  isArchived: boolean;
}

export interface LedgerSummary {
  totalBills: number;
  totalBillAmountPaisa: number;
  totalBillAmountBDT: number;
  totalPaidAmountPaisa: number;
  totalPaidAmountBDT: number;
  totalDueAmountPaisa: number;
  totalDueAmountBDT: number;
}

export interface OrganizationLedgerResponse {
  organization: {
    _id: string;
    name: string;
  };
  entries: LedgerEntry[];
  summary: LedgerSummary;
}

export interface BillQueryParams {
  status?: BillStatus;
  office?: string;
  organization?: string;
  archived?: 'true' | 'false' | 'all';
  search?: string;
  page?: number;
  limit?: number;
}

export interface LedgerQueryParams {
  organization: string;
  office?: string;
  search?: string;
  archived?: 'true' | 'false' | 'all';
}

export interface TodoQueryParams {
  status?: TodoStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface StatusBreakdownItem {
  count: number;
  amountPaisa: number;
}

export interface DashboardSummary {
  todos: {
    total: number;
    pending: number;
    ongoing: number;
    done: number;
    recent: Todo[];
  };
  bills: {
    totalCount: number;
    totalAmountPaisa: number;
    paidAmountPaisa: number;
    unpaidAmountPaisa: number;
    statusBreakdown: Record<BillStatus, StatusBreakdownItem>;
    recent: Bill[];
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: Array<{ field?: string; message: string }>;
}
