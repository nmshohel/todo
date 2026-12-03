'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Receipt,
  Building2,
  Briefcase,
  Edit2,
  Trash2,
  Eye,
  Archive,
  AlertCircle,
  Loader2,
  Clock,
  Send,
  CheckCircle2,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { billService, BillQueryParams } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import { Bill, BillStatus, Office, Organization } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { formatBDT, formatDate } from '@/lib/utils';
import { BillDetailsDialog } from '@/components/bills/bill-details-dialog';
import { toast } from 'sonner';

const ITEMS_PER_PAGE = 10;

function getVisiblePages(
  current: number,
  total: number
): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) {
    pages.push('ellipsis');
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (end < total - 1) {
    pages.push('ellipsis');
  }

  pages.push(total);
  return pages;
}

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalBills, setTotalBills] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [orgFilter, setOrgFilter] = useState<string>('ALL');

  // Dynamic filter dropdown data
  const [offices, setOffices] = useState<Office[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  // Details & Archive modal state
  const [detailsBill, setDetailsBill] = useState<Bill | null>(null);
  const [archiveConfirmBill, setArchiveConfirmBill] = useState<Bill | null>(null);
  const [archiving, setArchiving] = useState(false);

  // Delete modal state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadFilterOptions() {
      try {
        const [officesData, orgsData] = await Promise.all([
          officeService.getOffices(),
          organizationService.getOrganizations(),
        ]);
        setOffices(officesData);
        setOrganizations(orgsData);
      } catch {
        // Handled silently for filter dropdowns
      }
    }
    loadFilterOptions();
  }, []);

  const fetchBills = useCallback(async () => {
    try {
      setLoading(true);
      const params: BillQueryParams = {
        archived: 'false',
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      };
      if (statusFilter !== 'ALL') params.status = statusFilter as BillStatus;
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (orgFilter !== 'ALL') params.organization = orgFilter;
      if (search.trim()) params.search = search.trim();

      const data = await billService.getBills(params);
      setBills(data.bills);
      setTotalBills(data.meta?.total ?? data.bills.length);
      setTotalPages(data.meta?.totalPages ?? 1);
    } catch {
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, officeFilter, orgFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBills();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchBills]);

  const handleQuickStatusChange = async (
    bill: Bill,
    newStatus: BillStatus
  ) => {
    try {
      const updated = await billService.updateBillStatus(bill._id, newStatus);
      setBills((prev) =>
        prev.map((b) => (b._id === updated._id ? updated : b))
      );
      toast.success(`Bill status updated to "${newStatus}"`);
    } catch {
      toast.error('Failed to update bill status');
    }
  };

  const handleArchive = async () => {
    if (!archiveConfirmBill) return;
    setArchiving(true);
    try {
      await billService.archiveBill(archiveConfirmBill._id);
      toast.success('Bill archived and moved to Archive Bills');
      setArchiveConfirmBill(null);
      if (bills.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        await fetchBills();
      }
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to archive bill';
      toast.error(msg);
    } finally {
      setArchiving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    setDeleting(true);
    try {
      await billService.deleteBill(deleteConfirmId);
      toast.success('Bill permanently deleted');
      setDeleteConfirmId(null);
      if (bills.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        await fetchBills();
      }
    } catch {
      toast.error('Failed to delete bill');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status: BillStatus) => {
    switch (status) {
      case 'Bill Paid':
        return (
          <Badge variant="success" className="cursor-pointer gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Bill Paid
          </Badge>
        );
      case 'Bill Submit To Accounts':
        return (
          <Badge variant="info" className="cursor-pointer gap-1">
            <Send className="w-3 h-3" />
            Submitted
          </Badge>
        );
      case 'Note Initiate':
        return (
          <Badge variant="warning" className="cursor-pointer gap-1">
            <Clock className="w-3 h-3" />
            Note Initiate
          </Badge>
        );
      case 'Note Not Given':
      default:
        return (
          <Badge variant="secondary" className="cursor-pointer gap-1 bg-slate-200 text-slate-700">
            <FileText className="w-3 h-3" />
            Note Not Given
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
        <div>
          <h1 className="text-lg font-bold leading-tight text-slate-900">
            Bills
          </h1>
          <p className="text-[11px] text-slate-500">
            Track expenses, accounts workflows, and vendor bills
          </p>
        </div>
        <Link href="/bills/create" className="w-full sm:w-auto">
          <Button
            size="sm"
            className="w-full sm:w-auto h-8 px-2.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>New Bill</span>
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-2xs">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search by user or description..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9 h-9 text-sm"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-9 px-3 rounded-md border border-input bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-700"
        >
          <option value="ALL">All Statuses</option>
          <option value="Note Not Given">Note Not Given</option>
          <option value="Note Initiate">Note Initiate</option>
          <option value="Bill Submit To Accounts">
            Bill Submit To Accounts
          </option>
          <option value="Bill Paid">Bill Paid</option>
        </select>

        {/* Office Filter */}
        <select
          value={officeFilter}
          onChange={(e) => {
            setOfficeFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-9 px-3 rounded-md border border-input bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-700"
        >
          <option value="ALL">All Offices</option>
          {offices.map((o) => (
            <option key={o._id} value={o._id}>
              {o.name}
            </option>
          ))}
        </select>

        {/* Organization Filter */}
        <select
          value={orgFilter}
          onChange={(e) => {
            setOrgFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-9 px-3 rounded-md border border-input bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-700"
        >
          <option value="ALL">All Organizations</option>
          {organizations.map((org) => (
            <option key={org._id} value={org._id}>
              {org.name}
            </option>
          ))}
        </select>
      </div>

      {/* Bills Table */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">Loading bills...</p>
        </div>
      ) : bills.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">No bills found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-0.5">
              {search || statusFilter !== 'ALL' || officeFilter !== 'ALL' || orgFilter !== 'ALL'
                ? 'Try adjusting your search filters.'
                : 'Get started by creating your first bill.'}
            </p>
          </div>
          {!(search || statusFilter !== 'ALL' || officeFilter !== 'ALL' || orgFilter !== 'ALL') && (
            <Link href="/bills/create">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-4 h-4 mr-1.5" />
                Create Bill
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Card View (< md) */}
          <div className="block md:hidden space-y-2">
            {bills.map((bill) => (
              <div
                key={`mobile-${bill._id}`}
                className="bg-white rounded-lg border border-slate-200 p-2.5 shadow-2xs space-y-2"
              >
                {/* Top row: Date and Status Badge */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    {formatDate(bill.date)}
                  </span>
                  <div className="relative inline-block">
                    <select
                      value={bill.status}
                      onChange={(e) =>
                        handleQuickStatusChange(
                          bill,
                          e.target.value as BillStatus
                        )
                      }
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                    >
                      <option value="Note Not Given">Note Not Given</option>
                      <option value="Note Initiate">Note Initiate</option>
                      <option value="Bill Submit To Accounts">
                        Bill Submit To Accounts
                      </option>
                      <option value="Bill Paid">Bill Paid</option>
                    </select>
                    {getStatusBadge(bill.status)}
                  </div>
                </div>

                {/* Second row: Associate name & Amount */}
                <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-1.5">
                  <div className="font-semibold text-slate-900 text-sm">
                    {bill.userName}
                  </div>
                  <div className="font-bold text-base text-slate-900 shrink-0">
                    {formatBDT(bill.amountPaisa)}
                  </div>
                </div>

                {/* Badges row: Office and Organization */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{bill.office?.name || 'Unknown Office'}</span>
                  </span>
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>{bill.organization?.name || 'Unknown Org'}</span>
                  </span>
                </div>

                {/* Description */}
                {bill.description && (
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {bill.description}
                  </p>
                )}

                {/* Bottom row: Action buttons */}
                <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1.5 border-t border-slate-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDetailsBill(bill)}
                    title="View Details"
                    aria-label="View Details"
                    className="h-8 w-9 p-0 text-slate-700 hover:text-indigo-600 hover:border-indigo-300"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </Button>
                  <Link href={`/bills/${bill._id}`} className="flex-1 min-w-[80px]">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-8 text-xs text-slate-700 hover:text-blue-600 hover:border-blue-300"
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1.5" />
                      Edit
                    </Button>
                  </Link>
                  {bill.status === 'Bill Paid' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setArchiveConfirmBill(bill)}
                      title="Archive Bill"
                      aria-label="Archive Bill"
                      className="h-8 w-9 p-0 text-amber-700 border-amber-200 hover:text-amber-800 hover:bg-amber-50 hover:border-amber-300"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteConfirmId(bill._id)}
                    className="flex-1 min-w-[80px] h-8 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 hover:border-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-[10px] font-semibold text-slate-600 uppercase tracking-tight">
                  <th className="py-2 px-2">Date</th>
                  <th className="py-2 px-2">User Name</th>
                  <th className="py-2 px-2">Office</th>
                  <th className="py-2 px-2">Organization</th>
                  <th className="py-2 px-2 w-[180px] max-w-[180px]">
                    Description
                  </th>
                  <th className="py-2 px-2">Amount (BDT)</th>
                  <th className="py-2 px-2">Status</th>
                  <th className="py-2 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.map((bill) => (
                  <tr
                    key={bill._id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-1.5 px-2 whitespace-nowrap text-xs text-slate-600">
                      {formatDate(bill.date)}
                    </td>
                    <td className="py-1.5 px-2 whitespace-nowrap font-medium text-slate-900">
                      {bill.userName}
                    </td>
                    <td className="py-1.5 px-2 whitespace-nowrap text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{bill.office?.name || 'Unknown'}</span>
                      </span>
                    </td>
                    <td className="py-1.5 px-2 whitespace-nowrap text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        <span>{bill.organization?.name || 'Unknown'}</span>
                      </span>
                    </td>
                    <td
                      title={bill.description}
                      className="py-1.5 px-2 w-[180px] max-w-[180px] text-xs text-slate-600"
                    >
                      <div className="max-w-[180px] truncate">
                        {bill.description}
                      </div>
                    </td>
                    <td className="py-1.5 px-2 whitespace-nowrap font-semibold text-slate-900">
                      {formatBDT(bill.amountPaisa)}
                    </td>
                    <td className="py-1.5 px-2 whitespace-nowrap">
                      <div className="relative inline-block">
                        <select
                          value={bill.status}
                          onChange={(e) =>
                            handleQuickStatusChange(
                              bill,
                              e.target.value as BillStatus
                            )
                          }
                          className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                        >
                          <option value="Note Not Given">Note Not Given</option>
                          <option value="Note Initiate">Note Initiate</option>
                          <option value="Bill Submit To Accounts">
                            Bill Submit To Accounts
                          </option>
                          <option value="Bill Paid">Bill Paid</option>
                        </select>
                        {getStatusBadge(bill.status)}
                      </div>
                    </td>
                    <td className="py-1.5 px-2 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end space-x-0.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDetailsBill(bill)}
                          title="View Details"
                          aria-label="View Details"
                          className="h-7 w-7 p-0 text-slate-500 hover:text-indigo-600"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        {bill.status === 'Bill Paid' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setArchiveConfirmBill(bill)}
                            title="Archive Bill"
                            aria-label="Archive Bill"
                            className="h-7 w-7 p-0 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Link href={`/bills/${bill._id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Edit Bill"
                            className="h-7 w-7 p-0 text-slate-500 hover:text-blue-600"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Delete Bill"
                          onClick={() => setDeleteConfirmId(bill._id)}
                          className="h-7 w-7 p-0 text-slate-500 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-2xs">
            <p className="text-xs text-slate-600">
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}
              </span>
              –
              <span className="font-semibold text-slate-900">
                {Math.min(currentPage * ITEMS_PER_PAGE, totalBills)}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-900">{totalBills}</span>{' '}
              {totalBills === 1 ? 'bill' : 'bills'}
            </p>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage <= 1 || loading}
                className="h-7 px-2 text-xs text-slate-700"
              >
                <ChevronLeft className="w-3.5 h-3.5 mr-0.5" />
                Prev
              </Button>

              {getVisiblePages(currentPage, totalPages).map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1 text-xs text-slate-400 select-none"
                  >
                    ...
                  </span>
                ) : (
                  <Button
                    key={`page-${item}`}
                    type="button"
                    variant={item === currentPage ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCurrentPage(item)}
                    disabled={loading}
                    className={`h-7 min-w-[28px] px-1.5 text-xs ${
                      item === currentPage
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'text-slate-700'
                    }`}
                  >
                    {item}
                  </Button>
                )
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage >= totalPages || loading}
                className="h-7 px-2 text-xs text-slate-700"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Bill Details Modal */}
      <BillDetailsDialog
        bill={detailsBill}
        open={!!detailsBill}
        onOpenChange={(open) => !open && setDetailsBill(null)}
        onArchive={(bill) => setArchiveConfirmBill(bill)}
      />

      {/* Archive Confirmation Modal */}
      <Dialog
        open={!!archiveConfirmBill}
        onOpenChange={(open) => !open && setArchiveConfirmBill(null)}
      >
        <DialogContent>
          <DialogHeader>
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mb-2">
              <Archive className="w-5 h-5" />
            </div>
            <DialogTitle>Archive Bill</DialogTitle>
            <DialogDescription>
              Move this paid bill to Archive Bills? It will no longer appear in
              the active Bills list, and you can view or restore it anytime from
              the Archive Bills menu (it also remains in the Organization
              Ledger).
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setArchiveConfirmBill(null)}
              disabled={archiving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleArchive}
              disabled={archiving}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              {archiving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Archiving...
                </>
              ) : (
                'Archive Bill'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={!!deleteConfirmId}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-2">
              <AlertCircle className="w-5 h-5" />
            </div>
            <DialogTitle>Delete Bill</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete this bill record? This
              will immediately update your dashboard totals and cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Permanently Delete'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

