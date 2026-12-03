'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Building2, Briefcase, Loader2, ArrowLeft } from 'lucide-react';
import { billService } from '@/services/bill.service';
import { officeService } from '@/services/office.service';
import { organizationService } from '@/services/organization.service';
import { Office, Organization, Bill } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { paisaToBdt, bdtToPaisa, formatBDT } from '@/lib/utils';
import { toast } from 'sonner';

const billFormSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  office: z.string().min(1, 'Please select an office'),
  userName: z.string().trim().min(1, 'User name is required'),
  description: z.string().trim().min(1, 'Description is required'),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  paidAmount: z.number().min(0, 'Paid amount cannot be negative'),
  paidDate: z.string().optional(),
  organization: z.string().min(1, 'Please select an organization'),
  status: z.enum(['Note Not Given', 'Note Initiate', 'Bill Submit To Accounts', 'Bill Paid']),
  comments: z.string().trim().optional(),
});

type BillFormValues = z.infer<typeof billFormSchema>;

function getRefId(ref?: string | { _id: string } | null): string {
  if (!ref) return '';
  return typeof ref === 'string' ? ref : ref._id || '';
}

function getFormValues(initialData?: Bill): BillFormValues {
  return {
    date: initialData?.date
      ? new Date(initialData.date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    office: getRefId(initialData?.office),
    userName: initialData?.userName || '',
    description: initialData?.description || '',
    amount: initialData ? paisaToBdt(initialData.amountPaisa) : 0,
    paidAmount: initialData ? paisaToBdt(initialData.paidAmountPaisa || 0) : 0,
    paidDate: initialData?.paidDate
      ? new Date(initialData.paidDate).toISOString().split('T')[0]
      : '',
    organization: getRefId(initialData?.organization),
    status: initialData?.status || 'Note Not Given',
    comments: initialData?.comments || '',
  };
}

interface BillFormProps {
  initialData?: Bill;
  isEdit?: boolean;
}

export function BillForm({ initialData, isEdit = false }: BillFormProps) {
  const router = useRouter();

  const [offices, setOffices] = useState<Office[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  // Quick-Add Office Modal State
  const [officeModalOpen, setOfficeModalOpen] = useState(false);
  const [newOfficeName, setNewOfficeName] = useState('');
  const [creatingOffice, setCreatingOffice] = useState(false);
  const [officeError, setOfficeError] = useState<string | null>(null);

  // Quick-Add Organization Modal State
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [creatingOrg, setCreatingOrg] = useState(false);
  const [orgError, setOrgError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BillFormValues>({
    resolver: zodResolver(billFormSchema),
    defaultValues: getFormValues(initialData),
  });

  const watchedAmount = watch('amount');
  const watchedPaidAmount = watch('paidAmount');
  const safeAmount = Number.isFinite(Number(watchedAmount))
    ? Number(watchedAmount)
    : 0;
  const safePaidAmount = Number.isFinite(Number(watchedPaidAmount))
    ? Number(watchedPaidAmount)
    : 0;
  const duePreviewPaisa = bdtToPaisa(safeAmount) - bdtToPaisa(safePaidAmount);

  useEffect(() => {
    if (initialData) {
      reset(getFormValues(initialData));
    }
  }, [initialData, reset]);

  const officeOptions = useMemo<Array<{ _id: string; name: string }>>(() => {
    const initialOffice =
      initialData?.office && typeof initialData.office === 'object'
        ? initialData.office
        : null;
    if (
      initialOffice?._id &&
      initialOffice?.name &&
      !offices.some((o) => o._id === initialOffice._id)
    ) {
      return [initialOffice, ...offices];
    }
    return offices;
  }, [offices, initialData?.office]);

  const organizationOptions = useMemo<
    Array<{ _id: string; name: string }>
  >(() => {
    const initialOrg =
      initialData?.organization && typeof initialData.organization === 'object'
        ? initialData.organization
        : null;
    if (
      initialOrg?._id &&
      initialOrg?.name &&
      !organizations.some((org) => org._id === initialOrg._id)
    ) {
      return [initialOrg, ...organizations];
    }
    return organizations;
  }, [organizations, initialData?.organization]);

  const loadOptions = async () => {
    try {
      setLoadingOptions(true);
      const [fetchedOffices, fetchedOrgs] = await Promise.all([
        officeService.getOffices(),
        organizationService.getOrganizations(),
      ]);
      setOffices(fetchedOffices);
      setOrganizations(fetchedOrgs);
    } catch {
      toast.error('Failed to load offices and organizations');
    } finally {
      setLoadingOptions(false);
    }
  };

  useEffect(() => {
    loadOptions();
  }, []);

  const handleCreateOffice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfficeName.trim()) {
      setOfficeError('Office name is required');
      return;
    }

    setCreatingOffice(true);
    setOfficeError(null);
    try {
      const created = await officeService.createOffice(newOfficeName.trim());
      setOffices((prev) => [...prev, created]);
      // Auto-select in form
      setValue('office', created._id, {
        shouldValidate: true,
        shouldDirty: true,
      });
      toast.success(`Office "${created.name}" created and selected!`);
      setNewOfficeName('');
      setOfficeModalOpen(false);
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to create office';
      setOfficeError(msg);
    } finally {
      setCreatingOffice(false);
    }
  };

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) {
      setOrgError('Organization name is required');
      return;
    }

    setCreatingOrg(true);
    setOrgError(null);
    try {
      const created = await organizationService.createOrganization(
        newOrgName.trim()
      );
      setOrganizations((prev) => [...prev, created]);
      // Auto-select in form
      setValue('organization', created._id, {
        shouldValidate: true,
        shouldDirty: true,
      });
      toast.success(`Organization "${created.name}" created and selected!`);
      setNewOrgName('');
      setOrgModalOpen(false);
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to create organization';
      setOrgError(msg);
    } finally {
      setCreatingOrg(false);
    }
  };

  const onSubmit = async (values: BillFormValues) => {
    try {
      const payload = {
        ...values,
        amount: Number(values.amount),
        paidAmount: Number(values.paidAmount) || 0,
        paidDate: values.paidDate ? values.paidDate : null,
      };
      if (isEdit && initialData) {
        await billService.updateBill(initialData._id, payload);
        toast.success('Bill updated successfully');
      } else {
        await billService.createBill(payload);
        toast.success('Bill created successfully');
      }
      if (isEdit && initialData?.isArchived && values.status === 'Bill Paid') {
        router.push('/archive-bills');
      } else {
        router.push('/bills');
      }
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to save bill';
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2.5">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push('/bills')}
          className="h-8 px-2.5 text-xs text-slate-600"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          Back to Bills
        </Button>
        <h1 className="text-lg font-bold text-slate-900">
          {isEdit ? 'Edit Bill' : 'Create New Bill'}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white rounded-lg border border-slate-200 p-3 sm:p-4 shadow-2xs space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Bill Date */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Bill Date <span className="text-rose-500">*</span>
            </label>
            <Input type="date" disabled={isSubmitting} {...register('date')} />
            {errors.date && (
              <p className="text-xs text-rose-500">{errors.date.message}</p>
            )}
          </div>

          {/* User Name */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              User Name (Bill Associate) <span className="text-rose-500">*</span>
            </label>
            <Input
              placeholder="Person or staff associated with this bill"
              disabled={isSubmitting}
              {...register('userName')}
            />
            {errors.userName && (
              <p className="text-xs text-rose-500">{errors.userName.message}</p>
            )}
          </div>

          {/* Office (Dynamic Select) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Office</span>
                <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setNewOfficeName('');
                  setOfficeError(null);
                  setOfficeModalOpen(true);
                }}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline flex items-center space-x-0.5 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Office</span>
              </button>
            </div>
            <Controller
              name="office"
              control={control}
              render={({ field }) => (
                <select
                  name={field.name}
                  ref={field.ref}
                  value={field.value ?? ''}
                  onChange={(e) => field.onChange(e.target.value)}
                  onBlur={field.onBlur}
                  disabled={isSubmitting || loadingOptions}
                  className="w-full h-9 px-3 rounded-md border border-input bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-800"
                >
                  <option value="">-- Select Office --</option>
                  {officeOptions.map((o) => (
                    <option key={o._id} value={o._id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              )}
            />
            {errors.office && (
              <p className="text-xs text-rose-500">{errors.office.message}</p>
            )}
          </div>

          {/* Organization (Dynamic Select) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 flex items-center space-x-1">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                <span>Organization / Vendor</span>
                <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setNewOrgName('');
                  setOrgError(null);
                  setOrgModalOpen(true);
                }}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline flex items-center space-x-0.5 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Organization</span>
              </button>
            </div>
            <Controller
              name="organization"
              control={control}
              render={({ field }) => (
                <select
                  name={field.name}
                  ref={field.ref}
                  value={field.value ?? ''}
                  onChange={(e) => field.onChange(e.target.value)}
                  onBlur={field.onBlur}
                  disabled={isSubmitting || loadingOptions}
                  className="w-full h-9 px-3 rounded-md border border-input bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-800"
                >
                  <option value="">-- Select Organization --</option>
                  {organizationOptions.map((org) => (
                    <option key={org._id} value={org._id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              )}
            />
            {errors.organization && (
              <p className="text-xs text-rose-500">
                {errors.organization.message}
              </p>
            )}
          </div>

          {/* Amount in BDT */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Amount (BDT ৳) <span className="text-rose-500">*</span>
            </label>
            <Input
              type="number"
              step="0.01"
              placeholder="e.g., 2500.50"
              disabled={isSubmitting}
              {...register('amount', { valueAsNumber: true })}
            />
            {errors.amount && (
              <p className="text-xs text-rose-500">{errors.amount.message}</p>
            )}
          </div>

          {/* Paid Amount in BDT */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Paid Amount (BDT ৳)
              </label>
              {safeAmount > 0 && (
                <span
                  className={`text-[11px] font-medium ${
                    duePreviewPaisa > 0
                      ? 'text-amber-600'
                      : duePreviewPaisa === 0
                        ? 'text-emerald-600'
                        : 'text-blue-600'
                  }`}
                >
                  {duePreviewPaisa > 0
                    ? `Due: ${formatBDT(duePreviewPaisa)}`
                    : duePreviewPaisa === 0
                      ? 'Fully Paid'
                      : `Overpaid: ${formatBDT(Math.abs(duePreviewPaisa))}`}
                </span>
              )}
            </div>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g., 2500.50"
              disabled={isSubmitting}
              {...register('paidAmount', {
                setValueAs: (v) =>
                  v === '' || v === null || v === undefined ? 0 : Number(v),
              })}
            />
            {errors.paidAmount && (
              <p className="text-xs text-rose-500">
                {errors.paidAmount.message}
              </p>
            )}
          </div>

          {/* Paid Date */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Paid Date
            </label>
            <Input
              type="date"
              disabled={isSubmitting}
              {...register('paidDate')}
            />
            {errors.paidDate && (
              <p className="text-xs text-rose-500">{errors.paidDate.message}</p>
            )}
          </div>

          {/* Status */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Workflow Status <span className="text-rose-500">*</span>
            </label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <select
                  name={field.name}
                  ref={field.ref}
                  value={field.value ?? 'Note Not Given'}
                  onChange={(e) => field.onChange(e.target.value)}
                  onBlur={field.onBlur}
                  disabled={isSubmitting}
                  className="w-full h-9 px-3 rounded-md border border-input bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-800"
                >
                  <option value="Note Not Given">Note Not Given</option>
                  <option value="Note Initiate">Note Initiate</option>
                  <option value="Bill Submit To Accounts">
                    Bill Submit To Accounts
                  </option>
                  <option value="Bill Paid">Bill Paid</option>
                </select>
              )}
            />
            {errors.status && (
              <p className="text-xs text-rose-500">{errors.status.message}</p>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={2}
            placeholder="Details of the bill expense or purpose..."
            disabled={isSubmitting}
            {...register('description')}
            className="w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-sm shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          {errors.description && (
            <p className="text-xs text-rose-500">
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Comments */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">
            Internal Comments (Optional)
          </label>
          <textarea
            rows={2}
            placeholder="Additional notes for accounts or records..."
            disabled={isSubmitting}
            {...register('comments')}
            className="w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-sm shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2.5 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => router.push('/bills')}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium w-full sm:w-auto"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving Bill...
              </>
            ) : isEdit ? (
              'Update Bill'
            ) : (
              'Save Bill'
            )}
          </Button>
        </div>
      </form>

      {/* Quick Add Office Modal */}
      <Dialog open={officeModalOpen} onOpenChange={setOfficeModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Office</DialogTitle>
            <DialogDescription>
              Create an office option. It will be immediately selected in your
              bill form.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateOffice} className="space-y-4 pt-2">
            {officeError && (
              <div className="p-3 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg">
                {officeError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Office Name <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="e.g. Dhaka Branch, Regional HQ"
                value={newOfficeName}
                onChange={(e) => setNewOfficeName(e.target.value)}
                disabled={creatingOffice}
                autoFocus
              />
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOfficeModalOpen(false)}
                disabled={creatingOffice}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={creatingOffice}
              >
                {creatingOffice ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add & Select'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Quick Add Organization Modal */}
      <Dialog open={orgModalOpen} onOpenChange={setOrgModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Organization</DialogTitle>
            <DialogDescription>
              Create an organization vendor option. It will be immediately
              selected in your bill form.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateOrg} className="space-y-4 pt-2">
            {orgError && (
              <div className="p-3 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg">
                {orgError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Organization Name <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="e.g. Walton, Aarong, Beximco"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                disabled={creatingOrg}
                autoFocus
              />
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOrgModalOpen(false)}
                disabled={creatingOrg}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={creatingOrg}
              >
                {creatingOrg ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add & Select'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
