'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Archive,
  ArchiveRestore,
  Building2,
  Briefcase,
  Eye,
  Loader2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { billService, BillQueryParams } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import { Bill, Office, Organization } from '@/types';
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
import { BillDetailsDialog } from '@/components/bills/bill-details-dialog';
import { formatBDT, formatDate } from '@/lib/utils';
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

export default function ArchiveBillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalBills, setTotalBills] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [orgFilter, setOrgFilter] = useState<string>('ALL');

  // Filter options
  const [offices, setOffices] = useState<Office[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  // Details & Restore state
  const [detailsBill, setDetailsBill] = useState<Bill | null>(null);
  const [restoreConfirmBill, setRestoreConfirmBill] = useState<Bill | null>(
    null
  );
  const [restoring, setRestoring] = useState(false);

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

  const fetchArchivedBills = useCallback(async () => {
    try {
      setLoading(true);
      const params: BillQueryParams = {
        archived: 'true',
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      };
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (orgFilter !== 'ALL') params.organization = orgFilter;
      if (search.trim()) params.search = search.trim();

      const data = await billService.getBills(params);
      setBills(data.bills);
      setTotalBills(data.meta?.total ?? data.bills.length);
      setTotalPages(data.meta?.totalPages ?? 1);
    } catch {
      toast.error('Failed to load archived bills');
    } finally {
      setLoading(false);
    }
  }, [currentPage, officeFilter, orgFilter, search]);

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
      if (bills.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        await fetchArchivedBills();
      }
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to restore bill';
      toast.error(msg);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Archive Bills</h1>
          <p className="text-xs text-slate-500">
            Completed and archived paid bills stored for records and audit
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-auto">
          <Archive className="w-3.5 h-3.5 text-amber-600" />
          <span>
            {totalBills} {totalBills === 1 ? 'Archived Bill' : 'Archived Bills'}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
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

      {/* Archived Bills List */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            Loading archived bills...
          </p>
        </div>
      ) : bills.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <Archive className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              No archived bills found
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-0.5">
              {search || officeFilter !== 'ALL' || orgFilter !== 'ALL'
                ? 'Try adjusting your search or dropdown filters.'
                : 'Bills marked as "Bill Paid" can be archived from the Bills menu and will appear here.'}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Card View (< md) */}
          <div className="block md:hidden space-y-3">
            {bills.map((bill) => (
              <div
                key={`mobile-archived-${bill._id}`}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    {formatDate(bill.date)}
                  </span>
                  <Badge variant="success" className="gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Bill Paid
                  </Badge>
                </div>

                <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="font-semibold text-slate-900 text-sm">
                    {bill.userName}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-base text-slate-900">
                      {formatBDT(bill.amountPaisa)}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-medium">
                      Paid: {formatBDT(bill.paidAmountPaisa ?? 0)}
                      {bill.paidDate ? ` • ${formatDate(bill.paidDate)}` : ''}
                    </div>
                  </div>
                </div>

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

                {bill.archivedAt && (
                  <p className="text-[11px] text-slate-400">
                    Archived on {formatDate(bill.archivedAt)}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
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
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRestoreConfirmBill(bill)}
                    title="Restore to Active Bills"
                    aria-label="Restore to Active Bills"
                    className="h-8 w-9 p-0 text-blue-700 hover:text-blue-800 hover:bg-blue-50 hover:border-blue-300"
                  >
                    <ArchiveRestore className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">User Name</th>
                  <th className="py-3 px-4">Office</th>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">Bill Amount</th>
                  <th className="py-3 px-4">Paid Amount</th>
                  <th className="py-3 px-4">Paid Date</th>
                  <th className="py-3 px-4">Archived On</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.map((bill) => (
                  <tr
                    key={bill._id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600">
                      {formatDate(bill.date)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-900">
                      {bill.userName}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-700">
                      <span className="inline-flex items-center space-x-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{bill.office?.name || 'Unknown'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-700">
                      <span className="inline-flex items-center space-x-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        <span>{bill.organization?.name || 'Unknown'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-slate-900">
                      {formatBDT(bill.amountPaisa)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-emerald-700">
                      {formatBDT(bill.paidAmountPaisa ?? 0)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600">
                      {bill.paidDate ? formatDate(bill.paidDate) : '—'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500">
                      {bill.archivedAt ? formatDate(bill.archivedAt) : '—'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDetailsBill(bill)}
                          title="View Details"
                          aria-label="View Details"
                          className="h-8 w-8 p-0 text-slate-500 hover:text-indigo-600"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setRestoreConfirmBill(bill)}
                          title="Restore to Active Bills"
                          aria-label="Restore to Active Bills"
                          className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <ArchiveRestore className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-2xs">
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
              {totalBills === 1 ? 'archived bill' : 'archived bills'}
            </p>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage <= 1 || loading}
                className="h-8 px-2.5 text-xs text-slate-700"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Prev
              </Button>

              {getVisiblePages(currentPage, totalPages).map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1.5 text-xs text-slate-400 select-none"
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
                    className={`h-8 min-w-[32px] px-2 text-xs ${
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
                className="h-8 px-2.5 text-xs text-slate-700"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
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
        onUnarchive={(bill) => setRestoreConfirmBill(bill)}
      />

      {/* Restore Confirmation Modal */}
      <Dialog
        open={!!restoreConfirmBill}
        onOpenChange={(open) => !open && setRestoreConfirmBill(null)}
      >
        <DialogContent>
          <DialogHeader>
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
              <ArchiveRestore className="w-5 h-5" />
            </div>
            <DialogTitle>Restore Bill</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore this archived bill? It will be
              moved back to the active Bills menu.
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
              className="bg-blue-600 hover:bg-blue-700 text-white"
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
    </div>
  );
}
