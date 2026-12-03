'use client';

import React from 'react';
import Link from 'next/link';
import {
  Building2,
  Briefcase,
  Calendar,
  CalendarCheck2,
  User as UserIcon,
  FileText,
  MessageSquare,
  CheckCircle2,
  Clock,
  Send,
  Archive,
  ArchiveRestore,
  Edit2,
} from 'lucide-react';
import { Bill, BillStatus } from '@/types';
import { formatBDT, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

interface BillDetailsDialogProps {
  bill: Bill | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onArchive?: (bill: Bill) => void;
  onUnarchive?: (bill: Bill) => void;
  showEditButton?: boolean;
}

function renderStatusBadge(status: BillStatus) {
  switch (status) {
    case 'Bill Paid':
      return (
        <Badge variant="success" className="gap-1">
          <CheckCircle2 className="w-3 h-3" />
          Bill Paid
        </Badge>
      );
    case 'Bill Submit To Accounts':
      return (
        <Badge variant="info" className="gap-1">
          <Send className="w-3 h-3" />
          Submitted
        </Badge>
      );
    case 'Note Initiate':
      return (
        <Badge variant="warning" className="gap-1">
          <Clock className="w-3 h-3" />
          Note Initiate
        </Badge>
      );
    case 'Note Not Given':
    default:
      return (
        <Badge
          variant="secondary"
          className="gap-1 bg-slate-200 text-slate-700"
        >
          <FileText className="w-3 h-3" />
          Note Not Given
        </Badge>
      );
  }
}

export function BillDetailsDialog({
  bill,
  open,
  onOpenChange,
  onArchive,
  onUnarchive,
  showEditButton = true,
}: BillDetailsDialogProps) {
  if (!bill) return null;

  const paidAmountPaisa = bill.paidAmountPaisa ?? 0;
  const duePaisa = bill.amountPaisa - paidAmountPaisa;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <DialogTitle>Bill Details</DialogTitle>
            {renderStatusBadge(bill.status)}
            {bill.isArchived && (
              <Badge
                variant="secondary"
                className="gap-1 bg-slate-800 text-white"
              >
                <Archive className="w-3 h-3" />
                Archived
              </Badge>
            )}
          </div>
          <DialogDescription>
            Complete summary of bill record, payment status, and notes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {/* Financial Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                Bill Amount
              </p>
              <p className="text-base font-bold text-slate-900 mt-0.5">
                {formatBDT(bill.amountPaisa)}
              </p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-[11px] font-medium text-emerald-700 uppercase tracking-wide">
                Paid Amount
              </p>
              <p className="text-base font-bold text-emerald-700 mt-0.5">
                {formatBDT(paidAmountPaisa)}
              </p>
            </div>
            <div
              className={`rounded-lg border p-3 ${
                duePaisa > 0
                  ? 'border-amber-200 bg-amber-50/70'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <p
                className={`text-[11px] font-medium uppercase tracking-wide ${
                  duePaisa > 0 ? 'text-amber-700' : 'text-slate-500'
                }`}
              >
                Due
              </p>
              <p
                className={`text-base font-bold mt-0.5 ${
                  duePaisa > 0 ? 'text-amber-700' : 'text-slate-800'
                }`}
              >
                {formatBDT(duePaisa)}
              </p>
            </div>
          </div>

          {/* Core Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm border-t border-slate-100 pt-3">
            <div className="space-y-0.5">
              <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Bill Date
              </span>
              <p className="font-medium text-slate-800">
                {formatDate(bill.date)}
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                <CalendarCheck2 className="w-3.5 h-3.5" />
                Paid Date
              </span>
              <p className="font-medium text-slate-800">
                {bill.paidDate ? formatDate(bill.paidDate) : '—'}
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                <UserIcon className="w-3.5 h-3.5" />
                User Name
              </span>
              <p className="font-medium text-slate-800">{bill.userName}</p>
            </div>

            <div className="space-y-0.5">
              <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                Office
              </span>
              <p className="font-medium text-slate-800">
                {bill.office?.name || 'Unknown Office'}
              </p>
            </div>

            <div className="space-y-0.5 sm:col-span-2">
              <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5" />
                Organization / Vendor
              </span>
              <p className="font-medium text-slate-800">
                {bill.organization?.name || 'Unknown Organization'}
              </p>
            </div>

            {bill.isArchived && bill.archivedAt && (
              <div className="space-y-0.5 sm:col-span-2">
                <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                  <Archive className="w-3.5 h-3.5" />
                  Archived On
                </span>
                <p className="font-medium text-slate-800">
                  {formatDate(bill.archivedAt)}
                </p>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1 border-t border-slate-100 pt-3">
            <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              Description
            </span>
            <p className="text-sm text-slate-700 bg-slate-50 rounded-lg border border-slate-100 p-3 whitespace-pre-wrap break-words">
              {bill.description}
            </p>
          </div>

          {/* Comments */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" />
              Internal Comments
            </span>
            <p className="text-sm text-slate-600 bg-slate-50 rounded-lg border border-slate-100 p-3 whitespace-pre-wrap break-words">
              {bill.comments?.trim() ? bill.comments : 'No internal comments.'}
            </p>
          </div>

          {/* Timestamps */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-100 pt-2">
            <span>Created: {formatDate(bill.createdAt)}</span>
            <span>Updated: {formatDate(bill.updatedAt)}</span>
          </div>
        </div>

        <DialogFooter className="pt-2 gap-2 sm:gap-2">
          {!bill.isArchived && bill.status === 'Bill Paid' && onArchive && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onArchive(bill);
              }}
              className="text-amber-700 border-amber-300 hover:bg-amber-50"
            >
              <Archive className="w-3.5 h-3.5 mr-1.5" />
              Archive
            </Button>
          )}
          {bill.isArchived && onUnarchive && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onUnarchive(bill);
              }}
              className="text-blue-700 border-blue-300 hover:bg-blue-50"
            >
              <ArchiveRestore className="w-3.5 h-3.5 mr-1.5" />
              Restore to Bills
            </Button>
          )}
          {showEditButton && (
            <Link href={`/bills/${bill._id}`}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full sm:w-auto text-slate-700 hover:text-blue-600"
              >
                <Edit2 className="w-3.5 h-3.5 mr-1.5" />
                Edit Bill
              </Button>
            </Link>
          )}
          <Button
            type="button"
            size="sm"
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
