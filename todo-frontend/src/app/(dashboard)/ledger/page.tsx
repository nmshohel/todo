'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  BookOpen,
  Briefcase,
  Building2,
  Search,
  Wallet,
  CheckCircle2,
  Clock,
  Receipt,
  Loader2,
  Eye,
  X,
} from 'lucide-react';
import { billService, LedgerQueryParams } from '@/services/bill.service';
import { organizationService } from '@/services/organization.service';
import { officeService } from '@/services/office.service';
import {
  Bill,
  Office,
  Organization,
  OrganizationLedgerResponse,
} from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { BillDetailsDialog } from '@/components/bills/bill-details-dialog';
import { BillStatusBadge } from '@/components/bills/bill-status-badge';
import { formatAmount, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

function LedgerPageContent() {
  const searchParams = useSearchParams();
  const initialOrgParam = searchParams.get('organization') || '';

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  // Selected organization & filters
  const [selectedOrgId, setSelectedOrgId] = useState<string>(initialOrgParam);
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [archiveFilter, setArchiveFilter] = useState<'all' | 'false' | 'true'>(
    'all'
  );
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Ledger data
  const [ledger, setLedger] = useState<OrganizationLedgerResponse | null>(null);
  const [loadingLedger, setLoadingLedger] = useState(false);

  // Details dialog
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  useEffect(() => {
    if (initialOrgParam) {
      setSelectedOrgId(initialOrgParam);
    }
  }, [initialOrgParam]);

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
    if (!selectedOrgId) {
      setLedger(null);
      return;
    }

    try {
      setLoadingLedger(true);
      const params: LedgerQueryParams = {
        organization: selectedOrgId,
        archived: archiveFilter,
      };
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (search.trim()) params.search = search.trim();
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const data = await billService.getOrganizationLedger(params);
      setLedger(data);
    } catch {
      toast.error('Failed to load organization ledger');
    } finally {
      setLoadingLedger(false);
    }
  }, [selectedOrgId, officeFilter, archiveFilter, search, startDate, endDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLedger();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchLedger]);

  const hasSecondaryFilters =
    officeFilter !== 'ALL' ||
    archiveFilter !== 'all' ||
    Boolean(search.trim()) ||
    Boolean(startDate) ||
    Boolean(endDate);

  const clearSecondaryFilters = () => {
    setOfficeFilter('ALL');
    setArchiveFilter('all');
    setSearch('');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-2 -mt-3 sm:-mt-4">
      {/* Organization Selector & Secondary Filters */}
      <div className="bg-white px-2 pb-2 pt-1 rounded-xl border border-slate-200/80 shadow-soft space-y-1.5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
          <div className="md:col-span-2 space-y-0.5 min-w-0">
            <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1.5">
              <Briefcase className="w-3.5 h-3.5 text-brand-600 shrink-0" />
              <span>Select Organization</span>
            </label>
            <select
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              disabled={loadingOptions}
              className="w-full min-w-0 h-8 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            >
              <option value="">-- Choose an Organization --</option>
              {organizations.map((org) => (
                <option key={org._id} value={org._id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>

          {selectedOrgId && (
            <div className="space-y-0.5 min-w-0">
              <label className="text-xs font-semibold text-slate-700">
                Bill Scope
              </label>
              <select
                value={archiveFilter}
                onChange={(e) =>
                  setArchiveFilter(e.target.value as 'all' | 'false' | 'true')
                }
                className="w-full min-w-0 h-8 px-3 rounded-lg border border-input bg-white text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="all">All Bills (Active &amp; Archived)</option>
                <option value="false">Active Bills Only</option>
                <option value="true">Archived Bills Only</option>
              </select>
            </div>
          )}
        </div>

        {/* Secondary Filters (visible once an organization is chosen) */}
        {selectedOrgId && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1.5 border-t border-slate-100">
            <div className="space-y-0.5 min-w-0">
              <label className="text-[11px] font-medium text-slate-500">
                Search
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="User or description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-8 text-sm w-full min-w-0"
                />
              </div>
            </div>

            <div className="space-y-0.5 min-w-0">
              <label className="text-[11px] font-medium text-slate-500">
                Office
              </label>
              <select
                value={officeFilter}
                onChange={(e) => setOfficeFilter(e.target.value)}
                className="w-full min-w-0 h-8 px-3 rounded-md border border-input bg-white text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-700"
              >
                <option value="ALL">All Offices</option>
                {offices.map((o) => (
                  <option key={o._id} value={o._id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-0.5 min-w-0">
              <label className="text-[11px] font-medium text-slate-500">
                From Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start Date"
                className="h-8 text-sm w-full min-w-0"
              />
            </div>

            <div className="space-y-0.5 min-w-0">
              <label className="text-[11px] font-medium text-slate-500">
                To Date
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  aria-label="End Date"
                  className="h-8 text-sm flex-1 min-w-0"
                />
                {hasSecondaryFilters && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={clearSecondaryFilters}
                    title="Reset Filters"
                    className="h-8 px-2.5 text-slate-600 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* State 1: No organization selected */}
      {!selectedOrgId ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-6 sm:p-10 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
            <BookOpen className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-900">
              Select an Organization to View Ledger
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Pick an organization from the dropdown above or tap one below to
              view its bills, paid amounts, dues, and paid dates.
            </p>
          </div>

          {loadingOptions ? (
            <Loader2 className="w-5 h-5 animate-spin mx-auto text-brand-600" />
          ) : organizations.length === 0 ? (
            <Link href="/organizations">
              <Button
                size="sm"
                className="bg-brand-600 hover:bg-brand-700 text-white"
              >
                Manage Organizations
              </Button>
            </Link>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto pt-1">
              {organizations.map((org) => (
                <button
                  key={org._id}
                  type="button"
                  onClick={() => setSelectedOrgId(org._id)}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-brand-50 hover:border-brand-300 hover:text-brand-700 text-xs font-medium text-slate-700 transition-colors cursor-pointer max-w-full"
                >
                  <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{org.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : loadingLedger ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            Loading organization ledger...
          </p>
        </div>
      ) : ledger ? (
        <>
          {/* Selected Organization Banner & Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <Card className="border-slate-200/90 shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 px-2.5 pt-2 pb-0">
                <CardTitle className="text-[10px] sm:text-[11px] font-semibold text-slate-500">
                  Entries
                </CardTitle>
                <div className="p-0.5 bg-slate-100 text-slate-700 rounded-lg shrink-0">
                  <Receipt className="w-3 h-3" />
                </div>
              </CardHeader>
              <CardContent className="px-2.5 pb-2 pt-0">
                <div className="text-sm sm:text-base leading-tight font-bold text-slate-900">
                  {ledger.summary.totalBills}
                </div>
              </CardContent>
            </Card>

            <Card className="border-brand-100 bg-brand-50/20 shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 px-2.5 pt-2 pb-0">
                <CardTitle className="text-[10px] sm:text-[11px] font-semibold text-brand-800">
                  Total Bill
                </CardTitle>
                <div className="p-0.5 bg-brand-100 text-brand-700 rounded-lg shrink-0">
                  <Wallet className="w-3 h-3" />
                </div>
              </CardHeader>
              <CardContent className="px-2.5 pb-2 pt-0">
                <div className="text-sm sm:text-base leading-tight font-bold text-brand-900 break-words">
                  {formatAmount(ledger.summary.totalBillAmountPaisa)}
                </div>
              </CardContent>
            </Card>

            <Card className="border-emerald-100 bg-emerald-50/20 shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 px-2.5 pt-2 pb-0">
                <CardTitle className="text-[10px] sm:text-[11px] font-semibold text-emerald-800">
                  Total Paid
                </CardTitle>
                <div className="p-0.5 bg-emerald-100 text-emerald-700 rounded-lg shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                </div>
              </CardHeader>
              <CardContent className="px-2.5 pb-2 pt-0">
                <div className="text-sm sm:text-base leading-tight font-bold text-emerald-700 break-words">
                  {formatAmount(ledger.summary.totalPaidAmountPaisa)}
                </div>
              </CardContent>
            </Card>

            <Card className="border-amber-100 bg-amber-50/20 shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 px-2.5 pt-2 pb-0">
                <CardTitle className="text-[10px] sm:text-[11px] font-semibold text-amber-800">
                  Total Due
                </CardTitle>
                <div className="p-0.5 bg-amber-100 text-amber-700 rounded-lg shrink-0">
                  <Clock className="w-3 h-3" />
                </div>
              </CardHeader>
              <CardContent className="px-2.5 pb-2 pt-0">
                <div
                  className={`text-sm sm:text-base leading-tight font-bold break-words ${
                    ledger.summary.totalDueAmountPaisa > 0
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {formatAmount(ledger.summary.totalDueAmountPaisa)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Ledger Entries */}
          {ledger.entries.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-2">
              <h3 className="text-sm font-semibold text-slate-800">
                No ledger entries found
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No bills match{' '}
                <span className="font-semibold">
                  {ledger.organization.name}
                </span>{' '}
                with the current filters.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile & Tablet Ledger Cards (< xl) */}
              <div className="space-y-3 xl:hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ledger.entries.map((entry) => (
                    <div
                      key={`ledger-mobile-${entry._id}`}
                      className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-soft flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-500">
                            {formatDate(entry.date)}
                          </span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <BillStatusBadge status={entry.status} />
                            {entry.isArchived && (
                              <Badge
                                variant="outline"
                                className="text-[10px] py-0 px-1.5 border-slate-300 text-slate-600"
                              >
                                Archived
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div>
                          <p className="font-semibold text-sm text-slate-900 truncate">
                            <span className="text-slate-400 font-medium mr-1.5">{entry.billNumber ?? '—'}</span>{entry.userName}
                          </p>
                          <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">
                              {entry.office?.name || 'Unknown Office'}
                            </span>
                          </p>
                        </div>

                        <p className="text-xs text-slate-700 break-words">
                          {entry.description}
                        </p>

                        <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 rounded-lg p-3">
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400">
                              Bill Amount
                            </p>
                            <p className="font-bold text-slate-900 truncate">
                              {formatAmount(entry.amountPaisa)}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400">
                              Paid Amount
                            </p>
                            <p className="font-bold text-emerald-700 truncate">
                              {formatAmount(entry.paidAmountPaisa)}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400">Due</p>
                            <p
                              className={`font-bold truncate ${
                                entry.dueAmountPaisa > 0
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {formatAmount(entry.dueAmountPaisa)}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400">
                              Paid Date
                            </p>
                            <p className="font-semibold text-slate-700 truncate">
                              {entry.paidDate ? formatDate(entry.paidDate) : '—'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedBill(entry)}
                          className="w-full sm:w-auto h-8 text-xs text-slate-700 hover:text-indigo-600 hover:border-indigo-300"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1.5" />
                          Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Mobile & Tablet Totals Card */}
                <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {ledger.organization.name} — Totals (
                    {ledger.summary.totalBills}{' '}
                    {ledger.summary.totalBills === 1 ? 'bill' : 'bills'})
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="text-slate-400 text-[11px]">Bill Total</p>
                      <p className="font-bold truncate">
                        {formatAmount(ledger.summary.totalBillAmountPaisa)}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-slate-400 text-[11px]">Paid Total</p>
                      <p className="font-bold text-emerald-400 truncate">
                        {formatAmount(ledger.summary.totalPaidAmountPaisa)}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-slate-400 text-[11px]">Due Total</p>
                      <p
                        className={`font-bold truncate ${
                          ledger.summary.totalDueAmountPaisa > 0
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {formatAmount(ledger.summary.totalDueAmountPaisa)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop Ledger Table (>= xl) */}
              <div className="hidden xl:block bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-soft overflow-x-auto">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-4 h-4 text-brand-600" />
                    <h2 className="text-sm font-bold text-slate-900">
                      {ledger.organization.name} — Ledger Statement
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    {ledger.entries.length}{' '}
                    {ledger.entries.length === 1 ? 'record' : 'records'}
                  </span>
                </div>

                <table className="w-full table-auto text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                      <th className="py-3 px-2">Bill #</th>
                  <th className="py-3 px-2">Date</th>
                      <th className="py-3 px-2">User Name</th>
                      <th className="py-3 px-2">Office</th>
                      <th className="py-3 px-2">Description</th>
                      <th className="py-3 px-2 text-right">Bill Amount</th>
                      <th className="py-3 px-2 text-right">Paid Amount</th>
                      <th className="py-3 px-2 text-right">Due</th>
                      <th className="py-3 px-2">Paid Date</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 px-2 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ledger.entries.map((entry) => (
                      <tr
                        key={entry._id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 px-2 whitespace-nowrap text-xs font-semibold text-slate-500">
                          {entry.billNumber ?? '—'}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap text-xs text-slate-600">
                          {formatDate(entry.date)}
                        </td>
                        <td className="py-3 px-2 break-words font-medium text-slate-900">
                          {entry.userName}
                        </td>
                        <td className="py-3 px-2 text-xs text-slate-700 break-words">
                          <span className="inline-flex items-center space-x-1">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            <span>{entry.office?.name || 'Unknown'}</span>
                          </span>
                        </td>
                        <td className="py-3 px-2 break-words text-xs text-slate-600">
                          {entry.description}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap text-right font-semibold text-slate-900">
                          {formatAmount(entry.amountPaisa)}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap text-right font-semibold text-emerald-700">
                          {formatAmount(entry.paidAmountPaisa)}
                        </td>
                        <td
                          className={`py-3 px-2 whitespace-nowrap text-right font-semibold ${
                            entry.dueAmountPaisa > 0
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {formatAmount(entry.dueAmountPaisa)}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap text-xs text-slate-600">
                          {entry.paidDate ? formatDate(entry.paidDate) : '—'}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <BillStatusBadge status={entry.status} />
                            {entry.isArchived && (
                              <Badge
                                variant="outline"
                                className="text-[10px] py-0 px-1.5 border-slate-300 bg-slate-100 text-slate-600"
                              >
                                Archived
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedBill(entry)}
                            title="View Bill Details"
                            className="h-7 w-7 p-0 text-slate-700 hover:text-indigo-600 hover:border-indigo-300"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-900">
                      <td
                        colSpan={5}
                        className="py-3 px-2 text-xs uppercase tracking-wider text-slate-600"
                      >
                        Total ({ledger.summary.totalBills}{' '}
                        {ledger.summary.totalBills === 1 ? 'bill' : 'bills'})
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap text-right">
                        {formatAmount(ledger.summary.totalBillAmountPaisa)}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap text-right text-emerald-700">
                        {formatAmount(ledger.summary.totalPaidAmountPaisa)}
                      </td>
                      <td
                        className={`py-3 px-2 whitespace-nowrap text-right ${
                          ledger.summary.totalDueAmountPaisa > 0
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {formatAmount(ledger.summary.totalDueAmountPaisa)}
                      </td>
                      <td colSpan={3} />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}
        </>
      ) : null}

      {/* Bill Details Modal */}
      <BillDetailsDialog
        bill={selectedBill}
        open={!!selectedBill}
        onOpenChange={(open) => !open && setSelectedBill(null)}
      />
    </div>
  );
}

export default function LedgerPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">
            Loading ledger...
          </p>
        </div>
      }
    >
      <LedgerPageContent />
    </Suspense>
  );
}
