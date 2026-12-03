'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Briefcase,
  Building2,
  Search,
  Eye,
  Loader2,
  Receipt,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { billService, LedgerQueryParams } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import {
  Bill,
  BillStatus,
  Office,
  Organization,
  OrganizationLedger,
} from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

export default function LedgerPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  // Selected organization & filters
  const [selectedOrgId, setSelectedOrgId] = useState<string>('ALL');
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Ledger Data
  const [ledger, setLedger] = useState<OrganizationLedger | null>(null);
  const [loadingLedger, setLoadingLedger] = useState(true);

  // Details modal
  const [detailsBill, setDetailsBill] = useState<Bill | null>(null);

  useEffect(() => {
    async function loadOptions() {
      try {
        setLoadingOptions(true);
        const [orgsData, officesData] = await Promise.all([
          organizationService.getOrganizations(),
          officeService.getOffices(),
        ]);
        setOrganizations(orgsData);
        setOffices(officesData);
      } catch {
        toast.error('Failed to load organizations and offices');
      } finally {
        setLoadingOptions(false);
      }
    }
    loadOptions();
  }, []);

  const fetchLedger = useCallback(async () => {
    try {
      setLoadingLedger(true);
      const params: LedgerQueryParams = {
        includeArchived: 'true',
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      };
      if (selectedOrgId !== 'ALL') params.organization = selectedOrgId;
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (statusFilter !== 'ALL') params.status = statusFilter as BillStatus;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (search.trim()) params.search = search.trim();

      const data = await billService.getOrganizationLedger(params);
      setLedger(data);
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load organization ledger';
      toast.error(msg);
      setLedger(null);
    } finally {
      setLoadingLedger(false);
    }
  }, [
    selectedOrgId,
    officeFilter,
    statusFilter,
    startDate,
    endDate,
    search,
    currentPage,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLedger();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchLedger]);

  const hasFilters =
    selectedOrgId !== 'ALL' ||
    officeFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    !!startDate ||
    !!endDate ||
    !!search.trim();

  const resetFilters = () => {
    setSelectedOrgId('ALL');
    setOfficeFilter('ALL');
    setStatusFilter('ALL');
    setStartDate('');
    setEndDate('');
    setSearch('');
    setCurrentPage(1);
  };

  const getStatusTextClass = (status: BillStatus) => {
    switch (status) {
      case 'Bill Paid':
        return 'text-emerald-700';
      case 'Bill Submit To Accounts':
        return 'text-blue-700';
      case 'Note Initiate':
        return 'text-amber-700';
      case 'Note Not Given':
      default:
        return 'text-slate-600';
    }
  };

  return (
    <div className="space-y-2.5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Organization Ledger
          </h1>
          <p className="text-xs text-slate-500">
            Select an organization to review bill history, paid amounts, dues,
            and payment dates
          </p>
        </div>
      </div>

      {/* Organization Selector & Filters */}
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div className="space-y-1 flex-1">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-blue-600" />
              <span>Select Organization</span>
            </label>
            <select
              value={selectedOrgId}
              onChange={(e) => {
                setSelectedOrgId(e.target.value);
                setCurrentPage(1);
              }}
              disabled={loadingOptions}
              className="w-full h-9 px-2.5 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            >
              <option value="ALL">
                {loadingOptions
                  ? 'Loading organizations...'
                  : 'All Organizations'}
              </option>
              {organizations.map((org) => (
                <option key={org._id} value={org._id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetFilters}
              className="h-9 text-xs text-slate-600 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Reset
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2.5 border-t border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search user or description..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 h-9 text-sm"
              />
            </div>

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

            <Input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
              title="From Date"
              className="h-9 text-sm"
            />

            <Input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
              title="To Date"
              className="h-9 text-sm"
            />
        </div>
      </div>

      {/* Main Content */}
      {loadingLedger ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            Loading organization ledger...
          </p>
        </div>
      ) : !ledger ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <p className="text-sm text-slate-600">
            Could not load ledger data.
          </p>
        </div>
      ) : (
        <>
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <div className="bg-white rounded-lg border border-slate-200 px-2.5 py-1.5 shadow-2xs">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 truncate">
                Total Bills (
                {ledger.organization
                  ? ledger.organization.name
                  : 'All Organizations'}
                )
              </p>
              <p className="text-sm font-bold text-slate-900 leading-tight mt-0.5">
                {ledger.summary.totalBills}
              </p>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 px-2.5 py-1.5 shadow-2xs">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 truncate">
                Total Bill Amount
              </p>
              <p className="text-sm font-bold text-slate-900 leading-tight mt-0.5">
                {formatBDT(ledger.summary.totalBillAmountPaisa)}
              </p>
            </div>

            <div className="bg-white rounded-lg border border-emerald-200 px-2.5 py-1.5 shadow-2xs">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700 truncate">
                Total Paid Amount
              </p>
              <p className="text-sm font-bold text-emerald-700 leading-tight mt-0.5">
                {formatBDT(ledger.summary.totalPaidAmountPaisa)}
              </p>
            </div>

            <div
              className={`bg-white rounded-lg border px-2.5 py-1.5 shadow-2xs ${
                ledger.summary.totalDueAmountPaisa > 0
                  ? 'border-amber-200'
                  : 'border-slate-200'
              }`}
            >
              <p
                className={`text-[10px] font-semibold uppercase tracking-wide truncate ${
                  ledger.summary.totalDueAmountPaisa > 0
                    ? 'text-amber-700'
                    : 'text-slate-500'
                }`}
              >
                Total Due
              </p>
              <p
                className={`text-sm font-bold leading-tight mt-0.5 ${
                  ledger.summary.totalDueAmountPaisa > 0
                    ? 'text-amber-700'
                    : 'text-slate-900'
                }`}
              >
                {formatBDT(ledger.summary.totalDueAmountPaisa)}
              </p>
            </div>
          </div>

          {/* Ledger Entries */}
          {ledger.entries.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-2">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Receipt className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">
                No ledger entries found
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No bills match the current filters for{' '}
                <span className="font-medium text-slate-700">
                  {ledger.organization
                    ? ledger.organization.name
                    : 'All Organizations'}
                </span>
                .
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Cards (< md) */}
              <div className="block md:hidden space-y-2">
                {ledger.entries.map((entry) => (
                  <div
                    key={`mobile-ledger-${entry._id}`}
                    className="bg-white rounded-lg border border-slate-200 p-2.5 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500">
                        {formatDate(entry.date)}
                      </span>
                      <span
                        className={`text-xs font-medium ${getStatusTextClass(
                          entry.status
                        )}`}
                      >
                        {entry.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold text-slate-900 text-sm">
                        {entry.userName}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{entry.office?.name || 'Unknown'}</span>
                        </span>
                        {selectedOrgId === 'ALL' && (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs">
                            <Briefcase className="w-3.5 h-3.5 text-blue-400" />
                            <span>{entry.organization?.name || 'Unknown'}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {entry.description}
                    </p>

                    <div className="grid grid-cols-3 gap-1.5 rounded-md bg-slate-50 p-2 border border-slate-100 text-xs">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase">
                          Bill
                        </p>
                        <p className="font-semibold text-slate-900">
                          {formatBDT(entry.amountPaisa)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-emerald-600 uppercase">
                          Paid
                        </p>
                        <p className="font-semibold text-emerald-700">
                          {formatBDT(entry.paidAmountPaisa)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-amber-600 uppercase">
                          Due
                        </p>
                        <p
                          className={`font-semibold ${
                            entry.duePaisa > 0
                              ? 'text-amber-700'
                              : 'text-slate-700'
                          }`}
                        >
                          {formatBDT(entry.duePaisa)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 text-xs text-slate-500">
                      <span>
                        Paid Date:{' '}
                        <strong className="text-slate-700">
                          {entry.paidDate ? formatDate(entry.paidDate) : '—'}
                        </strong>
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailsBill(entry)}
                        className="h-7 text-xs text-slate-700 hover:text-indigo-600"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Ledger Table (>= md) */}
              <div className="hidden md:block bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-[10px] font-semibold text-slate-600 uppercase tracking-tight">
                      <th className="py-1.5 px-1.5">Date</th>
                      <th className="py-1.5 px-1.5">User Name</th>
                      <th className="py-1.5 px-1.5">Office</th>
                      {selectedOrgId === 'ALL' && (
                        <th className="py-1.5 px-1.5">Organization</th>
                      )}
                      <th className="py-1.5 px-1.5">Description</th>
                      <th className="py-1.5 px-1.5 text-right">Bill Amount</th>
                      <th className="py-1.5 px-1.5 text-right">Paid Amount</th>
                      <th className="py-1.5 px-1.5 text-right">Due</th>
                      <th className="py-1.5 px-1.5">Paid Date</th>
                      <th className="py-1.5 px-1.5">Status</th>
                      <th className="py-1.5 px-1.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ledger.entries.map((entry) => (
                      <tr
                        key={entry._id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-1.5 px-1.5 whitespace-nowrap text-xs text-slate-600">
                          {formatDate(entry.date)}
                        </td>
                        <td className="py-1.5 px-1.5 whitespace-nowrap font-medium text-slate-900">
                          {entry.userName}
                        </td>
                        <td className="py-1.5 px-1.5 whitespace-nowrap text-xs text-slate-700">
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{entry.office?.name || 'Unknown'}</span>
                          </span>
                        </td>
                        {selectedOrgId === 'ALL' && (
                          <td className="py-1.5 px-1.5 whitespace-nowrap text-xs text-slate-700">
                            <span className="inline-flex items-center gap-1">
                              <Briefcase className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{entry.organization?.name || 'Unknown'}</span>
                            </span>
                          </td>
                        )}
                        <td className="py-1.5 px-1.5 max-w-[160px] truncate text-xs text-slate-600">
                          {entry.description}
                        </td>
                        <td className="py-1.5 px-1.5 whitespace-nowrap text-right font-semibold text-slate-900">
                          {formatBDT(entry.amountPaisa)}
                        </td>
                        <td className="py-1.5 px-1.5 whitespace-nowrap text-right font-medium text-emerald-700">
                          {formatBDT(entry.paidAmountPaisa)}
                        </td>
                        <td
                          className={`py-1.5 px-1.5 whitespace-nowrap text-right font-semibold ${
                            entry.duePaisa > 0
                              ? 'text-amber-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {formatBDT(entry.duePaisa)}
                        </td>
                        <td className="py-1.5 px-1.5 whitespace-nowrap text-xs text-slate-600">
                          {entry.paidDate ? formatDate(entry.paidDate) : '—'}
                        </td>
                        <td className="py-1.5 px-1.5 whitespace-nowrap text-xs font-medium">
                          <span className={getStatusTextClass(entry.status)}>
                            {entry.status}
                          </span>
                        </td>
                        <td className="py-1.5 px-1.5 whitespace-nowrap text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDetailsBill(entry)}
                            className="h-6 px-1 text-xs text-slate-600 hover:text-indigo-600"
                          >
                            <Eye className="w-3.5 h-3.5 mr-0.5" />
                            Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-xs">
                      <td
                        colSpan={selectedOrgId === 'ALL' ? 5 : 4}
                        className="py-1.5 px-1.5 text-right text-[10px] uppercase tracking-tight text-slate-600"
                      >
                        Total ({ledger.summary.totalBills}{' '}
                        {ledger.summary.totalBills === 1 ? 'bill' : 'bills'})
                      </td>
                      <td className="py-1.5 px-1.5 whitespace-nowrap text-right text-slate-900">
                        {formatBDT(ledger.summary.totalBillAmountPaisa)}
                      </td>
                      <td className="py-1.5 px-1.5 whitespace-nowrap text-right text-emerald-700">
                        {formatBDT(ledger.summary.totalPaidAmountPaisa)}
                      </td>
                      <td
                        className={`py-1.5 px-1.5 whitespace-nowrap text-right ${
                          ledger.summary.totalDueAmountPaisa > 0
                            ? 'text-amber-700'
                            : 'text-slate-900'
                        }`}
                      >
                        {formatBDT(ledger.summary.totalDueAmountPaisa)}
                      </td>
                      <td colSpan={3} />
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Pagination */}
              {(() => {
                const totalEntries =
                  ledger.meta?.total ?? ledger.summary.totalBills;
                const totalPages = ledger.meta?.totalPages ?? 1;
                return (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-2xs">
                    <p className="text-xs text-slate-600">
                      Showing{' '}
                      <span className="font-semibold text-slate-900">
                        {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                      </span>
                      –
                      <span className="font-semibold text-slate-900">
                        {Math.min(currentPage * ITEMS_PER_PAGE, totalEntries)}
                      </span>{' '}
                      of{' '}
                      <span className="font-semibold text-slate-900">
                        {totalEntries}
                      </span>{' '}
                      {totalEntries === 1 ? 'entry' : 'entries'}
                    </p>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                        disabled={currentPage <= 1 || loadingLedger}
                        className="h-7 px-2 text-xs text-slate-700"
                      >
                        <ChevronLeft className="w-3.5 h-3.5 mr-0.5" />
                        Prev
                      </Button>

                      {getVisiblePages(currentPage, totalPages).map(
                        (item, idx) =>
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
                              variant={
                                item === currentPage ? 'default' : 'outline'
                              }
                              size="sm"
                              onClick={() => setCurrentPage(item)}
                              disabled={loadingLedger}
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
                          setCurrentPage((prev) =>
                            Math.min(totalPages, prev + 1)
                          )
                        }
                        disabled={currentPage >= totalPages || loadingLedger}
                        className="h-7 px-2 text-xs text-slate-700"
                      >
                        Next
                        <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                      </Button>
                    </div>
                  </div>
                );
              })()}
            </>
          )}
        </>
      )}

      {/* Bill Details Modal */}
      <BillDetailsDialog
        bill={detailsBill}
        open={!!detailsBill}
        onOpenChange={(open) => !open && setDetailsBill(null)}
      />
    </div>
  );
}
