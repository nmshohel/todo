'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wallet,
  CheckCircle2,
  Clock,
  Send,
  Plus,
  ArrowRight,
  CheckSquare,
  Receipt,
  FileText,
  BookOpen,
  Archive,
} from 'lucide-react';
import { dashboardService } from '@/services/dashboard.service';
import { DashboardSummary } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BillStatusBadge } from '@/components/bills/bill-status-badge';
import { useAuth } from '@/context/auth-context';
import { formatBDT, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSummary() {
      try {
        setLoading(true);
        const data = await dashboardService.getSummary();
        setSummary(data);
      } catch {
        toast.error('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    }
    loadSummary();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[132px] rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const bills = summary?.bills;
  const todos = summary?.todos;
  const totalAmount = bills?.totalAmountPaisa || 0;
  const paidCount = bills?.statusBreakdown?.['Bill Paid']?.count || 0;
  const paidPct = totalAmount > 0 ? Math.round(((bills?.paidAmountPaisa || 0) / totalAmount) * 100) : 0;
  const todoTotal = todos?.total || 0;
  const todoDonePct = todoTotal > 0 ? Math.round(((todos?.done || 0) / todoTotal) * 100) : 0;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0];

  const stats = [
    {
      label: 'Total bills amount',
      value: formatBDT(totalAmount),
      icon: Wallet,
      tone: 'from-brand-500 to-violet-600',
      footer: (
        <>
          Across <span className="font-semibold text-slate-700">{bills?.totalBills || 0}</span> recorded bills
        </>
      ),
    },
    {
      label: 'Paid amount',
      value: formatBDT(bills?.paidAmountPaisa || 0),
      icon: CheckCircle2,
      tone: 'from-emerald-400 to-emerald-600',
      progress: { pct: paidPct, bar: 'bg-emerald-500' },
      footer: (
        <>
          <span className="font-semibold text-emerald-600">{paidPct}%</span> collected · {paidCount} settled
        </>
      ),
    },
    {
      label: 'Unpaid / due amount',
      value: formatBDT(bills?.unpaidAmountPaisa || 0),
      icon: Clock,
      tone: 'from-amber-400 to-orange-500',
      footer: (
        <>
          <span className="font-semibold text-amber-600">{(bills?.totalBills || 0) - paidCount}</span> bills in pipeline
        </>
      ),
    },
    {
      label: 'Tasks & todos',
      value: String(todoTotal),
      icon: CheckSquare,
      tone: 'from-sky-400 to-brand-500',
      progress: { pct: todoDonePct, bar: 'bg-sky-500' },
      footer: (
        <span className="flex flex-wrap gap-x-2">
          <span className="text-amber-600">{todos?.pending || 0} pending</span>
          <span className="text-slate-300">·</span>
          <span className="text-sky-600">{todos?.ongoing || 0} ongoing</span>
          <span className="text-slate-300">·</span>
          <span className="text-emerald-600">{todos?.done || 0} done</span>
        </span>
      ),
    },
  ];

  const stages = [
    { key: 'Note Not Given', label: 'Note Not Given', hint: 'Initial stage, note not started', icon: FileText, variant: 'secondary' as const, dot: 'bg-slate-400', bar: 'bg-slate-400' },
    { key: 'Note Initiate', label: 'Note Initiate', hint: 'Draft notes pending submission', icon: Clock, variant: 'warning' as const, dot: 'bg-amber-500', bar: 'bg-amber-500' },
    { key: 'Note Approved', label: 'Note Approved', hint: 'Note approved, ready to submit', icon: CheckCircle2, variant: 'info' as const, dot: 'bg-indigo-500', bar: 'bg-indigo-500' },
    { key: 'Bill Submit To Accounts', label: 'Submitted to Accounts', hint: 'Awaiting payment clearance', icon: Send, variant: 'info' as const, dot: 'bg-sky-500', bar: 'bg-sky-500' },
    { key: 'Bill Paid', label: 'Bill Paid', hint: 'Settled and archived', icon: CheckCircle2, variant: 'success' as const, dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  ] as const;

  return (
    <div className="space-y-8">
      {/* Greeting & quick actions */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-600">{greeting}{firstName ? `, ${firstName}` : ''} 👋</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Dashboard overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Financial breakdown, bill workflow status and task summary at a glance.
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Link href="/ledger" className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="h-9 w-full sm:w-auto">
              <BookOpen className="mr-1.5 h-4 w-4 text-slate-500" />
              Ledger
            </Button>
          </Link>
          <Link href="/archive-bills" className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="h-9 w-full sm:w-auto">
              <Archive className="mr-1.5 h-4 w-4 text-slate-500" />
              Archive
            </Button>
          </Link>
          <Link href="/todos" className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="h-9 w-full sm:w-auto">
              <Plus className="mr-1.5 h-4 w-4 text-slate-500" />
              Add todo
            </Button>
          </Link>
          <Link href="/bills/create" className="w-full sm:w-auto">
            <Button size="sm" className="h-9 w-full sm:w-auto">
              <Plus className="mr-1.5 h-4 w-4" />
              Create bill
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone, footer, progress }) => (
          <Card key={label} className="group relative overflow-hidden transition-shadow hover:shadow-elevated">
            <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${tone} opacity-[0.08] blur-xl transition-opacity group-hover:opacity-[0.14]`} />
            <CardContent className="relative p-5">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-slate-500">{label}</p>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white shadow-sm`}>
                  <Icon className="h-[18px] w-[18px]" />
                </div>
              </div>
              <p className="mt-3 break-words text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {value}
              </p>
              {progress && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${progress.bar} transition-[width] duration-700`} style={{ width: `${progress.pct}%` }} />
                </div>
              )}
              <p className="mt-2.5 text-xs text-slate-500">{footer}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Bill pipeline */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 border-b border-slate-100 pb-5">
          <div>
            <CardTitle className="text-base">Bill workflow pipeline</CardTitle>
            <p className="mt-1 text-xs text-slate-500">Monetary totals and record count grouped by current stage</p>
          </div>
          <Link href="/bills" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
            View all bills
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="pt-6">
          {/* Stacked distribution bar */}
          {totalAmount > 0 && (
            <div className="mb-6 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              {stages.map((st) => {
                const amt = bills?.statusBreakdown?.[st.key]?.amountPaisa || 0;
                const pct = (amt / totalAmount) * 100;
                return pct > 0 ? (
                  <div key={st.key} className={`${st.bar} h-full first:rounded-l-full last:rounded-r-full`} style={{ width: `${pct}%` }} title={`${st.label}: ${pct.toFixed(1)}%`} />
                ) : null;
              })}
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {stages.map((st, idx) => {
              const Icon = st.icon;
              const data = bills?.statusBreakdown?.[st.key];
              return (
                <div key={st.key} className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 transition-colors hover:bg-white hover:border-slate-300/80">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-slate-700">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${st.dot}`} />
                      <span className="truncate">{idx + 1}. {st.label}</span>
                    </span>
                    <Badge variant={st.variant} className="gap-1">
                      <Icon className="h-3 w-3" />
                      {data?.count || 0}
                    </Badge>
                  </div>
                  <p className="mt-3 text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
                    {formatBDT(data?.amountPaisa || 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">{st.hint}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-slate-100 pb-4">
            <CardTitle className="flex items-center gap-2.5 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Receipt className="h-4 w-4" />
              </span>
              Recent bills
            </CardTitle>
            <Link href="/bills" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 p-0">
            {!bills?.recent || bills.recent.length === 0 ? (
              <EmptyState icon={Receipt} text="No bills recorded yet." />
            ) : (
              bills.recent.map((bill) => (
                <div key={bill._id} className="flex items-center justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-slate-50/70">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                      {bill.userName?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{bill.billNumber ? `${bill.billNumber} · ` : ''}{bill.userName}</p>
                      <p className="truncate text-xs text-slate-500">
                        {bill.description}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatDate(bill.date)} · {bill.office?.name || 'Office'}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right space-y-1">
                    <p className="text-sm font-semibold text-slate-900 tabular-nums">{formatBDT(bill.amountPaisa)}</p>
                    <BillStatusBadge status={bill.status} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-slate-100 pb-4">
            <CardTitle className="flex items-center gap-2.5 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                <CheckSquare className="h-4 w-4" />
              </span>
              Recent todos
            </CardTitle>
            <Link href="/todos" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 p-0">
            {!todos?.recent || todos.recent.length === 0 ? (
              <EmptyState icon={CheckSquare} text="No tasks added yet." />
            ) : (
              todos.recent.map((todo) => (
                <div key={todo._id} className="flex items-center justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-slate-50/70">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        todo.status === 'Done'
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : todo.status === 'Ongoing'
                          ? 'border-sky-400'
                          : 'border-slate-300'
                      }`}
                    >
                      {todo.status === 'Done' && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <p className={`truncate text-sm font-medium ${todo.status === 'Done' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {todo.title}
                      </p>
                      <p className="text-[11px] text-slate-400">Created {formatDate(todo.createdAt)}</p>
                    </div>
                  </div>
                  {todo.status === 'Done' && <Badge variant="success">Done</Badge>}
                  {todo.status === 'Ongoing' && <Badge variant="info">Ongoing</Badge>}
                  {todo.status === 'Pending' && <Badge variant="warning">Pending</Badge>}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, text }: { icon: React.ElementType; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}
