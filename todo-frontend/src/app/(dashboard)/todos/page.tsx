'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  Clock,
  PlayCircle,
  Edit2,
  Trash2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { todoService, TodoQueryParams } from '@/services/todo.service';
import { Todo, TodoStatus } from '@/types';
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
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Create / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState<TodoStatus>('Pending');
  const [submitting, setSubmitting] = useState(false);

  // Delete modal state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      const params: TodoQueryParams = {};
      if (statusFilter !== 'ALL') params.status = statusFilter as TodoStatus;
      if (search.trim()) params.search = search.trim();

      const data = await todoService.getTodos(params);
      setTodos(data.todos);
    } catch {
      toast.error('Failed to load todos');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTodos();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchTodos]);

  const handleOpenCreate = () => {
    setEditingTodo(null);
    setFormTitle('');
    setFormDescription('');
    setFormStatus('Pending');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setFormTitle(todo.title);
    setFormDescription(todo.description || '');
    setFormStatus(todo.status);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      toast.error('Title is required');
      return;
    }

    setSubmitting(true);
    try {
      if (editingTodo) {
        const updated = await todoService.updateTodo(editingTodo._id, {
          title: formTitle.trim(),
          description: formDescription.trim(),
          status: formStatus,
        });
        setTodos((prev) =>
          prev.map((t) => (t._id === updated._id ? updated : t))
        );
        toast.success('Todo updated successfully');
      } else {
        const created = await todoService.createTodo({
          title: formTitle.trim(),
          description: formDescription.trim(),
          status: formStatus,
        });
        setTodos((prev) => [created, ...prev]);
        toast.success('Todo created successfully');
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Operation failed';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (
    todo: Todo,
    newStatus: TodoStatus
  ) => {
    try {
      const updated = await todoService.updateTodoStatus(todo._id, newStatus);
      setTodos((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t))
      );
      toast.success(`Status updated to ${newStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    setDeleting(true);
    try {
      await todoService.deleteTodo(deleteConfirmId);
      setTodos((prev) => prev.filter((t) => t._id !== deleteConfirmId));
      toast.success('Todo deleted successfully');
      setDeleteConfirmId(null);
    } catch {
      toast.error('Failed to delete todo');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status: TodoStatus) => {
    switch (status) {
      case 'Done':
        return (
          <Badge variant="success" className="cursor-pointer gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Done
          </Badge>
        );
      case 'Ongoing':
        return (
          <Badge variant="info" className="cursor-pointer gap-1">
            <PlayCircle className="w-3 h-3" />
            Ongoing
          </Badge>
        );
      case 'Pending':
      default:
        return (
          <Badge variant="warning" className="cursor-pointer gap-1">
            <Clock className="w-3 h-3" />
            Pending
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Todos</h1>
          <p className="text-xs text-slate-500">
            Organize and track your tasks and work items
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white font-medium shadow-sm"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          <span>New Todo</span>
        </Button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-soft">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search todos by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
            Status:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-none w-full sm:w-auto h-9 px-3 rounded-md border border-input bg-white text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Done">Done</option>
          </select>
        </div>
      </div>

      {/* Todo List / Table */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">Loading your todos...</p>
        </div>
      ) : todos.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">No todos found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-0.5">
              {search || statusFilter !== 'ALL'
                ? 'Try adjusting your search query or status filter.'
                : 'Get started by creating your first todo task.'}
            </p>
          </div>
          {!(search || statusFilter !== 'ALL') && (
            <Button
              onClick={handleOpenCreate}
              size="sm"
              className="bg-brand-600 hover:bg-brand-700 text-white"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create Todo
            </Button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-soft divide-y divide-slate-100">
          {todos.map((todo) => (
            <div
              key={todo._id}
              className="p-4 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-4"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={`text-sm font-semibold break-words ${
                      todo.status === 'Done'
                        ? 'line-through text-slate-400'
                        : 'text-slate-800'
                    }`}
                  >
                    {todo.title}
                  </h3>
                  <div className="relative inline-block">
                    <select
                      value={todo.status}
                      onChange={(e) =>
                        handleQuickStatusChange(
                          todo,
                          e.target.value as TodoStatus
                        )
                      }
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Ongoing">Ongoing</option>
                      <option value="Done">Done</option>
                    </select>
                    {getStatusBadge(todo.status)}
                  </div>
                </div>

                {todo.description && (
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {todo.description}
                  </p>
                )}

                <div className="text-[11px] text-slate-400 pt-1">
                  Created {formatDate(todo.createdAt)}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-1 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenEdit(todo)}
                  className="h-8 w-8 p-0 text-slate-500 hover:text-brand-600"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteConfirmId(todo._id)}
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
              {editingTodo ? 'Edit Todo' : 'Create New Todo'}
            </DialogTitle>
            <DialogDescription>
              {editingTodo
                ? 'Update the details for this task.'
                : 'Fill in the information to add a task to your list.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Title <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="e.g., Submit monthly tax returns"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                disabled={submitting}
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Description (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Additional notes or action steps..."
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                disabled={submitting}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as TodoStatus)}
                disabled={submitting}
                className="w-full h-9 px-3 rounded-md border border-input bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring text-slate-700"
              >
                <option value="Pending">Pending</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Done">Done</option>
              </select>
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
                ) : editingTodo ? (
                  'Save Changes'
                ) : (
                  'Create Todo'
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
            <DialogTitle>Delete Todo</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete this todo? This action
              cannot be undone.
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
                'Delete Todo'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
