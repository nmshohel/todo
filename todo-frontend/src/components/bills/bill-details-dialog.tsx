'use client';

import React from 'react';
import Link from 'next/link';
import {
  Calendar,
  User as UserIcon,
  Building2,
  Briefcase,
  FileText,
  MessageSquare,
  Archive,
  Edit2,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { Bill } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { BillStatusBadge } from '@/components/bills/bill-status-badge';
import { formatBDT, formatDate } from '@/lib/utils';

interface BillDetailsDialogProps {
  bill: Bill | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onArchiveClick?: (bill: Bill) => void;
  showEditButton?: boolean;
}

export function BillDetailsDialog({
  bill,
  open,
  onOpenChange,
  onArchiveClick,
  showEditButton = true,
}: BillDetailsDialogProps) {
  if (!bill) return null;

  const paidAmountPaisa = bill.paidAmountPaisa ?? 0;
  const dueAmountPaisa = bill.amountPaisa - paidAmountPaisa;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <DialogTitle className="text-lg font-bold text-slate-900">
              Bill Details{bill.billNumber ? ` · ${bill.billNumber}` : ''}
            </DialogTitle>
            <BillStatusBadge status={bill.status} />
            {bill.isArchived && (
              <Badge
                variant="outline"
                className="gap-1 border-slate-300 bg-slate-100 text-slate-700"
              >
                <Archive className="w-3 h-3" />
                Archived
              </Badge>
            )}
          </div>
          <DialogDescription>
            Complete billing, payment, and workflow details for this record.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-1">
          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Bill Amount
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {formatBDT(bill.amountPaisa)}
              </p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                Paid Amount
              </p>
              <p className="mt-1 text-lg font-bold text-emerald-700">
                {formatBDT(paidAmountPaisa)}
              </p>
            </div>
            <div
              className={`rounded-lg border p-3.5 ${
                dueAmountPaisa > 0
                  ? 'border-amber-200 bg-amber-50/60'
                  : 'border-emerald-200 bg-emerald-50/40'
              }`}
            >
              <p
                className={`text-[11px] font-semibold uppercase tracking-wide ${
                  dueAmountPaisa > 0 ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                Due Amount
              </p>
              <p
                className={`mt-1 text-lg font-bold ${
                  dueAmountPaisa > 0 ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {formatBDT(dueAmountPaisa)}
              </p>
            </div>
          </div>

          {/* Core Information Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-200 p-4 bg-white">
            <div className="flex items-start space-x-2.5">
              <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  Bill Date
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {formatDate(bill.date)}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  Paid Date
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {bill.paidDate ? formatDate(bill.paidDate) : 'Not Paid Yet'}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <UserIcon className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  User Name (Associate)
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {bill.userName}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-medium text-slate-500">Office</p>
                <p className="text-sm font-semibold text-slate-900">
                  {bill.office?.name || 'Unknown Office'}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <Briefcase className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  Organization / Vendor
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {bill.organization?.name || 'Unknown Organization'}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  {bill.isArchived ? 'Archived On' : 'Created On'}
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {bill.isArchived && bill.archivedAt
                    ? formatDate(bill.archivedAt)
                    : formatDate(bill.createdAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700 flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Description</span>
            </p>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 text-sm text-slate-800 whitespace-pre-wrap break-words">
              {bill.description}
            </div>
          </div>

          {/* Internal Comments */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700 flex items-center space-x-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>Internal Comments</span>
            </p>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 text-sm text-slate-700 whitespace-pre-wrap break-words">
              {bill.comments?.trim() ? (
                bill.comments
              ) : (
                <span className="text-slate-400 italic">No comments added.</span>
              )}
            </div>
          </div>

          {/* Record Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-100">
            <span>Created: {formatDate(bill.createdAt)}</span>
            <span>Last Updated: {formatDate(bill.updatedAt)}</span>
          </div>
        </div>

        <DialogFooter className="pt-2 gap-2">
          {bill.status === 'Bill Paid' &&
            !bill.isArchived &&
            onArchiveClick && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onOpenChange(false);
                  onArchiveClick(bill);
                }}
                className="text-amber-700 border-amber-300 hover:bg-amber-50 hover:text-amber-800"
              >
                <Archive className="w-4 h-4 mr-1.5" />
                Archive Bill
              </Button>
            )}
          {showEditButton && (
            <Link href={`/bills/${bill._id}`}>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto text-brand-600 border-brand-200 hover:bg-brand-50"
              >
                <Edit2 className="w-4 h-4 mr-1.5" />
                Edit Bill
              </Button>
            </Link>
          )}
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="bg-slate-900 hover:bg-slate-800 text-white"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
