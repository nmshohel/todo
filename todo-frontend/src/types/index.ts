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
  office: {
    _id: string;
    name: string;
  };
  userName: string;
  description: string;
  amountPaisa: number;
  paidAmountPaisa?: number;
  paidDate?: string | null;
  organization: {
    _id: string;
    name: string;
  };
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

export interface DashboardSummary {
  todos: {
    total: number;
    pending: number;
    ongoing: number;
    done: number;
    statusBreakdown: Record<TodoStatus, number>;
    recent: Todo[];
  };
  bills: {
    totalBills: number;
    totalAmountPaisa: number;
    totalAmountBDT: number;
    paidAmountPaisa: number;
    paidAmountBDT: number;
    unpaidAmountPaisa: number;
    unpaidAmountBDT: number;
    statusBreakdown: Record<
      BillStatus,
      { count: number; amountPaisa: number; amountBDT: number }
    >;
    recent: Bill[];
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  errors?: Array<{ path?: string; message: string }>;
}

