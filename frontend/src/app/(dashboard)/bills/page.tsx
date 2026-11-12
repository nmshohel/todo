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
  AlertCircle,
  Loader2,
  Clock,
  Send,
  CheckCircle2,
  FileText,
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
import { toast } from 'sonner';

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [officeFilter, setOfficeFilter] = useState<string>('ALL');
  const [orgFilter, setOrgFilter] = useState<string>('ALL');

  // Dynamic filter dropdown data
  const [offices, setOffices] = useState<Office[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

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
      const params: BillQueryParams = {};
      if (statusFilter !== 'ALL') params.status = statusFilter as BillStatus;
      if (officeFilter !== 'ALL') params.office = officeFilter;
      if (orgFilter !== 'ALL') params.organization = orgFilter;
      if (search.trim()) params.search = search.trim();

      const data = await billService.getBills(params);
      setBills(data.bills);
    } catch {
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, officeFilter, orgFilter, search]);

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

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    setDeleting(true);
    try {
      await billService.deleteBill(deleteConfirmId);
      setBills((prev) => prev.filter((b) => b._id !== deleteConfirmId));
      toast.success('Bill permanently deleted');
      setDeleteConfirmId(null);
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Bills</h1>
          <p className="text-xs text-slate-500">
            Track expenses, accounts workflows, and vendor bills
          </p>
        </div>
        <Link href="/bills/create" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm">
            <Plus className="w-4 h-4 mr-1.5" />
            <span>New Bill</span>
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search by user or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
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
          onChange={(e) => setOfficeFilter(e.target.value)}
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
          onChange={(e) => setOrgFilter(e.target.value)}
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
          <div className="block md:hidden space-y-3">
            {bills.map((bill) => (
              <div
                key={`mobile-${bill._id}`}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3"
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
                <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2.5">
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
                <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                  <Link href={`/bills/${bill._id}`} className="flex-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-8 text-xs text-slate-700 hover:text-blue-600 hover:border-blue-300"
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1.5" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteConfirmId(bill._id)}
                    className="flex-1 h-8 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 hover:border-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Delete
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
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Amount (BDT)</th>
                  <th className="py-3 px-4">Status</th>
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
                    <td className="py-3.5 px-4 max-w-xs truncate text-xs text-slate-600">
                      {bill.description}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-slate-900">
                      {formatBDT(bill.amountPaisa)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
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
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <Link href={`/bills/${bill._id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-slate-500 hover:text-blue-600"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirmId(bill._id)}
                          className="h-8 w-8 p-0 text-slate-500 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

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

