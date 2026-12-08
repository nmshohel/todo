'use client';

import React from 'react';
import { Clock, Send, CheckCircle2, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { BillStatus } from '@/types';

interface BillStatusBadgeProps {
  status: BillStatus;
  interactive?: boolean;
}

export function BillStatusBadge({
  status,
  interactive = false,
}: BillStatusBadgeProps) {
  const interactiveClass = interactive ? 'cursor-pointer' : '';

  switch (status) {
    case 'Bill Paid':
      return (
        <Badge variant="success" className={`${interactiveClass} gap-1`}>
          <CheckCircle2 className="w-3 h-3" />
          Bill Paid
        </Badge>
      );
    case 'Bill Submit To Accounts':
      return (
        <Badge variant="info" className={`${interactiveClass} gap-1`}>
          <Send className="w-3 h-3" />
          Submitted
        </Badge>
      );
    case 'Note Initiate':
      return (
        <Badge variant="warning" className={`${interactiveClass} gap-1`}>
          <Clock className="w-3 h-3" />
          Note Initiate
        </Badge>
      );
    case 'Note Approved':
      return (
        <Badge variant="info" className={`${interactiveClass} gap-1`}>
          <CheckCircle2 className="w-3 h-3" />
          Note Approved
        </Badge>
      );
    case 'Note Not Given':
    default:
      return (
        <Badge
          variant="secondary"
          className={`${interactiveClass} gap-1`}
        >
          <FileText className="w-3 h-3" />
          Note Not Given
        </Badge>
      );
  }
}
