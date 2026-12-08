'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Building2,
  Edit2,
  Trash2,
  AlertCircle,
  Loader2,
  Search,
} from 'lucide-react';
import { officeService } from '@/services/office.service';
import { Office } from '@/types';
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
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function OfficesPage() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Create / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffice, setEditingOffice] = useState<Office | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete modal state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteTargetName, setDeleteTargetName] = useState<string>('');
  const [deleting, setDeleting] = useState(false);

  const fetchOffices = useCallback(async () => {
    try {
      setLoading(true);
      const data = await officeService.getOffices();
      setOffices(data);
    } catch {
      toast.error('Failed to load offices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffices();
  }, [fetchOffices]);

  const handleOpenCreate = () => {
    setEditingOffice(null);
    setNameInput('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (office: Office) => {
    setEditingOffice(office);
    setNameInput(office.name);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setFormError('Office name is required');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      if (editingOffice) {
        const updated = await officeService.updateOffice(
          editingOffice._id,
          nameInput.trim()
        );
        setOffices((prev) =>
          prev.map((o) => (o._id === updated._id ? updated : o))
        );
        toast.success(`Office renamed to "${updated.name}"`);
      } else {
        const created = await officeService.createOffice(nameInput.trim());
        setOffices((prev) => [...prev, created]);
        toast.success(`Office "${created.name}" created`);
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Operation failed';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    setDeleting(true);
    try {
      await officeService.deleteOffice(deleteConfirmId);
      setOffices((prev) => prev.filter((o) => o._id !== deleteConfirmId));
      toast.success('Office deleted successfully');
      setDeleteConfirmId(null);
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to delete office';
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  const filteredOffices = offices.filter((o) =>
    o.name.toLowerCase().includes(search.toLowerCase().trim())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Offices</h1>
          <p className="text-xs text-slate-500">
            Manage dynamic office options for your bills
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white font-medium shadow-sm"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          <span>New Office</span>
        </Button>
      </div>

      <div className="flex items-center gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-soft">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search offices by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">Loading offices...</p>
        </div>
      ) : filteredOffices.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">No offices found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-0.5">
              {search
                ? 'No office matching your search term.'
                : 'Add your first office to use when creating bills.'}
            </p>
          </div>
          {!search && (
            <Button
              onClick={handleOpenCreate}
              size="sm"
              className="bg-brand-600 hover:bg-brand-700 text-white"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Office
            </Button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-soft divide-y divide-slate-100">
          {filteredOffices.map((office) => (
            <div
              key={office._id}
              className="p-4 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4"
            >
              <div className="flex items-center space-x-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-slate-800 truncate">
                    {office.name}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Added {formatDate(office.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenEdit(office)}
                  className="h-8 w-8 p-0 text-slate-500 hover:text-brand-600"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDeleteConfirmId(office._id);
                    setDeleteTargetName(office.name);
                  }}
                  className="h-8 w-8 p-0 text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingOffice ? 'Rename Office' : 'Add New Office'}
            </DialogTitle>
            <DialogDescription>
              {editingOffice
                ? 'Renaming this office will update all bills referencing it.'
                : 'Enter a unique name for this office.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {formError && (
              <div className="p-3 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg">
                {formError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Office Name <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="e.g., Head Office, Chittagong Branch"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                disabled={submitting}
                autoFocus
              />
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-brand-600 hover:bg-brand-700 text-white"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : editingOffice ? (
                  'Rename'
                ) : (
                  'Add Office'
                )}
              </Button>
            </DialogFooter>
          </form>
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
            <DialogTitle>Delete Office</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{deleteTargetName}&quot;? If
              any bills currently reference this office, deletion will be
              blocked to protect your bill data.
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
                'Delete Office'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

