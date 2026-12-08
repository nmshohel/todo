'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Archive,
  ArchiveRestore,
  Building2,
  Briefcase,
  Trash2,
  AlertCircle,
  Loader2,
  Eye,
} from 'lucide-react';
import { billService, BillQueryParams } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import { Bill, Office, Organization } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { BillDetailsDialog } from '@/components/bills/bill-details-dialog';
import { BillStatusBadge } from '@/components/bills/bill-status-badge';
import { formatAmount, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

const ARCHIVE_BILLS_PER_PAGE = 10;

export default function ArchiveBillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [orgFilter, setOrgFilter] = useState<string>('ALL');

  // Filter options
  const [offices, setOffices] = useState<Office[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  // Details modal
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  // Restore (unarchive) modal
  const [restoreConfirmBill, setRestoreConfirmBill] = useState<Bill | null>(
    null
  );
  const [restoring, setRestoring] = useState(false);

  // Delete modal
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

  useEffect(() => {
    setPage(1);
  }, [officeFilter, orgFilter, search]);

  const fetchArchivedBills = useCallback(async () => {
    try {
      setLoading(true);
      const params: BillQueryParams = {
        archived: 'true',
        page,
        limit: ARCHIVE_BILLS_PER_PAGE,
      };
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (orgFilter !== 'ALL') params.organization = orgFilter;
      if (search.trim()) params.search = search.trim();

      const data = await billService.getBills(params);
      setBills(data.bills);
      setTotalPages(data.meta?.totalPages || 1);
      setTotalCount(data.meta?.total ?? data.bills.length);
    } catch {
      toast.error('Failed to load archived bills');
    } finally {
      setLoading(false);
    }
  }, [officeFilter, orgFilter, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchArchivedBills();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchArchivedBills]);

  const handleRestore = async () => {
    if (!restoreConfirmBill) return;
    setRestoring(true);
    try {
      await billService.unarchiveBill(restoreConfirmBill._id);
      toast.success('Bill restored back to active Bills');
      setRestoreConfirmBill(null);
      if (bills.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await fetchArchivedBills();
      }
    } catch {
      toast.error('Failed to restore bill');
    } finally {
      setRestoring(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    setDeleting(true);
    try {
      await billService.deleteBill(deleteConfirmId);
      toast.success('Archived bill permanently deleted');
      setDeleteConfirmId(null);
      if (bills.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await fetchArchivedBills();
      }
    } catch {
      toast.error('Failed to delete bill');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-2 -mt-3 sm:-mt-4">
      {/* Header */}
      <div className="flex justify-end">
        <div className="text-xs font-medium text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-lg shadow-soft">
          Total Archived:{' '}
          <span className="font-bold text-slate-900">{totalCount}</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white p-2 rounded-xl border border-slate-200/80 shadow-soft">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search by user or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>

        <select
          value={officeFilter}
          onChange={(e) => setOfficeFilter(e.target.value)}
          className="w-full min-w-0 h-9 px-3 rounded-md border border-input bg-white text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-700"
        >
          <option value="ALL">All Offices</option>
          {offices.map((o) => (
            <option key={o._id} value={o._id}>
              {o.name}
            </option>
          ))}
        </select>

        <select
          value={orgFilter}
          onChange={(e) => setOrgFilter(e.target.value)}
          className="w-full min-w-0 h-9 px-3 rounded-md border border-input bg-white text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-700"
        >
          <option value="ALL">All Organizations</option>
          {organizations.map((org) => (
            <option key={org._id} value={org._id}>
              {org.name}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            Loading archived bills...
          </p>
        </div>
      ) : bills.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto text-amber-500">
            <Archive className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              No archived bills found
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-0.5">
              {search || officeFilter !== 'ALL' || orgFilter !== 'ALL'
                ? 'Try adjusting your search or filter criteria.'
                : 'Bills with status "Bill Paid" can be archived from the Bills menu and will appear here.'}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile & Tablet Card Grid (< xl) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:hidden gap-3">
            {bills.map((bill) => {
              const paidPaisa = bill.paidAmountPaisa ?? 0;
              const duePaisa = bill.amountPaisa - paidPaisa;
              return (
                <div
                  key={`arch-mobile-${bill._id}`}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-soft flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500">
                        {formatDate(bill.date)}
                      </span>
                      <BillStatusBadge status={bill.status} />
                    </div>

                    <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2.5">
                      <div className="font-semibold text-slate-900 text-sm truncate min-w-0">
                        <span className="text-slate-400 font-medium mr-1.5">{bill.billNumber ?? '—'}</span>{bill.userName}
                      </div>
                      <div className="font-bold text-base text-slate-900 shrink-0">
                        {formatAmount(bill.amountPaisa)}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px] bg-slate-50 rounded-lg p-2.5">
                      <div className="min-w-0">
                        <p className="text-slate-400">Paid</p>
                        <p className="font-semibold text-emerald-700 truncate">
                          {formatAmount(paidPaisa)}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-slate-400">Due</p>
                        <p
                          className={`font-semibold truncate ${
                            duePaisa > 0 ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {formatAmount(duePaisa)}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-slate-400">Paid Date</p>
                        <p className="font-semibold text-slate-700 truncate">
                          {bill.paidDate ? formatDate(bill.paidDate) : '—'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 max-w-full">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {bill.office?.name || 'Unknown Office'}
                        </span>
                      </span>
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 max-w-full">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {bill.organization?.name || 'Unknown Org'}
                        </span>
                      </span>
                    </div>

                    {bill.description && (
                      <p className="text-xs text-slate-600 line-clamp-2 break-words">
                        {bill.description}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedBill(bill)}
                      className="h-8 px-2 text-xs text-slate-700 hover:text-indigo-600 hover:border-indigo-300"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1 shrink-0" />
                      Details
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRestoreConfirmBill(bill)}
                      className="h-8 px-2 text-xs text-brand-700 hover:bg-brand-50 hover:border-brand-300"
                    >
                      <ArchiveRestore className="w-3.5 h-3.5 mr-1 shrink-0" />
                      Restore
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteConfirmId(bill._id)}
                      className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50 hover:border-rose-300"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1 shrink-0" />
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table (>= xl) */}
          <div className="hidden xl:block bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-soft overflow-x-auto">
            <table className="w-full table-auto text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-2">Bill #</th>
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2">User Name</th>
                  <th className="py-3 px-2">Office</th>
                  <th className="py-3 px-2">Organization</th>
                  <th className="py-3 px-2">Description</th>
                  <th className="py-3 px-2 text-right">Bill Amount</th>
                  <th className="py-3 px-2 text-right">Paid Amount</th>
                  <th className="py-3 px-2 text-right">Due</th>
                  <th className="py-3 px-2">Paid Date</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.map((bill) => {
                  const paidPaisa = bill.paidAmountPaisa ?? 0;
                  const duePaisa = bill.amountPaisa - paidPaisa;
                  return (
                    <tr
                      key={bill._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-2 whitespace-nowrap text-xs font-semibold text-slate-500">
                        {bill.billNumber ?? '—'}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap text-xs text-slate-600">
                        {formatDate(bill.date)}
                      </td>
                      <td className="py-3 px-2 break-words font-medium text-slate-900">
                        {bill.userName}
                      </td>
                      <td className="py-3 px-2 text-xs text-slate-700 break-words">
                        <span className="inline-flex items-center space-x-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{bill.office?.name || 'Unknown'}</span>
                        </span>
                      </td>
                      <td className="py-3 px-2 text-xs text-slate-700 break-words">
                        <span className="inline-flex items-center space-x-1">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          <span>{bill.organization?.name || 'Unknown'}</span>
                        </span>
                      </td>
                      <td className="py-3 px-2 break-words text-xs text-slate-600">
                        {bill.description}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap text-right font-semibold text-slate-900">
                        {formatAmount(bill.amountPaisa)}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap text-right font-medium text-emerald-700">
                        {formatAmount(paidPaisa)}
                      </td>
                      <td
                        className={`py-3 px-2 whitespace-nowrap text-right font-medium ${
                          duePaisa > 0 ? 'text-amber-700' : 'text-slate-500'
                        }`}
                      >
                        {formatAmount(duePaisa)}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap text-xs text-slate-600">
                        {bill.paidDate ? formatDate(bill.paidDate) : '—'}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap text-right">
                        <div className="flex flex-nowrap items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedBill(bill)}
                            title="View Bill Details"
                            className="h-7 w-7 p-0 text-slate-700 hover:text-indigo-600 hover:border-indigo-300"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setRestoreConfirmBill(bill)}
                            title="Restore to Active Bills"
                            className="h-7 w-7 p-0 text-brand-700 border-brand-200 hover:bg-brand-50"
                          >
                            <ArchiveRestore className="w-3.5 h-3.5" />
                          </Button>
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
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <Pagination
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={ARCHIVE_BILLS_PER_PAGE}
            itemLabel="archived bills"
            onPageChange={setPage}
          />
        </>
      )}

      {/* Bill Details Modal */}
      <BillDetailsDialog
        bill={selectedBill}
        open={!!selectedBill}
        onOpenChange={(open) => !open && setSelectedBill(null)}
      />

      {/* Restore Confirmation Modal */}
      <Dialog
        open={!!restoreConfirmBill}
        onOpenChange={(open) => !open && setRestoreConfirmBill(null)}
      >
        <DialogContent>
          <DialogHeader>
            <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center mb-2">
              <ArchiveRestore className="w-5 h-5" />
            </div>
            <DialogTitle>Restore Bill</DialogTitle>
            <DialogDescription>
              Restore the archived bill for{' '}
              <span className="font-semibold text-slate-800">
                {restoreConfirmBill?.userName}
              </span>{' '}
              back to the active Bills list?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRestoreConfirmBill(null)}
              disabled={restoring}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleRestore}
              disabled={restoring}
              className="bg-brand-600 hover:bg-brand-700 text-white"
            >
              {restoring ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Restoring...
                </>
              ) : (
                'Restore Bill'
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
            <DialogTitle>Delete Archived Bill</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete this archived bill?
              This action cannot be undone and will remove it from organization
              ledgers and dashboard totals.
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
