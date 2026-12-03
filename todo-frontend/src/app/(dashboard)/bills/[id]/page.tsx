'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { billService } from '@/services/bill.service';
import { Bill } from '@/types';
import { BillForm } from '@/components/bills/bill-form';
import { Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function BillDetailPage() {
  const params = useParams();
  const router = useRouter();
  const billId = params?.id as string;

  const [bill, setBill] = useState<Bill | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBill = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await billService.getBillById(billId);
      setBill(data);
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Bill not found';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [billId]);

  useEffect(() => {
    if (billId) {
      fetchBill();
    }
  }, [billId, fetchBill]);

  if (loading) {
    return (
      <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-2" />
        <p className="text-xs text-slate-500 font-medium">Loading bill details...</p>
      </div>
    );
  }

  if (error || !bill) {
    return (
      <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          Bill Not Found
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          {error || 'The requested bill record could not be found or you do not have permission to view it.'}
        </p>
        <Button
          onClick={() => router.push('/bills')}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Return to Bills
        </Button>
      </div>
    );
  }

  return <BillForm key={bill._id} initialData={bill} isEdit={true} />;
}

