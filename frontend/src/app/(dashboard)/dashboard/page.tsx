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
  Loader2,
  CheckSquare,
  Receipt,
  FileText,
} from 'lucide-react';
import { dashboardService } from '@/services/dashboard.service';
import { DashboardSummary } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { formatBDT, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function DashboardPage() {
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
      <div className="p-16 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-3" />
        <p className="text-sm font-medium text-slate-500">
          Calculating your financial statistics and tasks...
        </p>
      </div>
    );
  }

  const bills = summary?.bills;
  const todos = summary?.todos;

  return (
    <div className="space-y-8">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time financial breakdown, bill workflow status, and task summary
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <Link href="/todos" className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="w-full sm:w-auto shadow-2xs">
              <Plus className="w-4 h-4 mr-1.5" />
              Add Todo
            </Button>
          </Link>
          <Link href="/bills/create" className="w-full sm:w-auto">
            <Button size="sm" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white shadow-2xs">
              <Plus className="w-4 h-4 mr-1.5" />
              Create Bill
            </Button>
          </Link>
        </div>
      </div>

      {/* Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Bill Amount */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-slate-500">
              Total Bills Amount
            </CardTitle>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Wallet className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {formatBDT(bills?.totalAmountPaisa || 0)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Across <span className="font-semibold">{bills?.totalBills || 0}</span> recorded bills
            </p>
          </CardContent>
        </Card>

        {/* Total Paid Amount */}
        <Card className="border-emerald-100 bg-emerald-50/20 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-emerald-800">
              Paid Amount
            </CardTitle>
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700 tracking-tight">
              {formatBDT(bills?.paidAmountPaisa || 0)}
            </div>
            <p className="text-xs text-emerald-600/90 mt-1 font-medium">
              {bills?.statusBreakdown?.['Bill Paid']?.count || 0} bills settled
            </p>
          </CardContent>
        </Card>

        {/* Total Unpaid / Pending Amount */}
        <Card className="border-amber-100 bg-amber-50/20 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-amber-800">
              Unpaid / Due Amount
            </CardTitle>
            <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
              <Clock className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700 tracking-tight">
              {formatBDT(bills?.unpaidAmountPaisa || 0)}
            </div>
            <p className="text-xs text-amber-600/90 mt-1 font-medium">
              {(bills?.totalBills || 0) - (bills?.statusBreakdown?.['Bill Paid']?.count || 0)} bills in pipeline
            </p>
          </CardContent>
        </Card>

        {/* Total Todos */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-slate-500">
              Active Tasks &amp; Todos
            </CardTitle>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <CheckSquare className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {todos?.total || 0}
            </div>
            <div className="flex items-center space-x-2 mt-1.5 text-xs">
              <span className="text-amber-600 font-medium">{todos?.pending || 0} Pending</span>
              <span className="text-slate-300">•</span>
              <span className="text-blue-600 font-medium">{todos?.ongoing || 0} Ongoing</span>
              <span className="text-slate-300">•</span>
              <span className="text-emerald-600 font-medium">{todos?.done || 0} Done</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bill Workflow Status Breakdown */}
      <Card className="border-slate-200/90 shadow-2xs">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">
                Bill Workflow Pipeline Breakdown
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Exact monetary totals and record count grouped by current stage
              </p>
            </div>
            <Link
              href="/bills"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>View all bills</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stage 1: Note Not Given */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 flex items-center space-x-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>1. Note Not Given</span>
                </span>
                <Badge variant="secondary">
                  {bills?.statusBreakdown?.['Note Not Given']?.count || 0}
                </Badge>
              </div>
              <div className="text-xl font-bold text-slate-900">
                {formatBDT(bills?.statusBreakdown?.['Note Not Given']?.amountPaisa || 0)}
              </div>
              <p className="text-[11px] text-slate-500">
                Initial stage without note initiated
              </p>
            </div>

            {/* Stage 2: Note Initiate */}
            <div className="p-4 rounded-xl border border-amber-200/70 bg-amber-50/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-900 flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>2. Note Initiate</span>
                </span>
                <Badge variant="warning">
                  {bills?.statusBreakdown?.['Note Initiate']?.count || 0}
                </Badge>
              </div>
              <div className="text-xl font-bold text-slate-900">
                {formatBDT(bills?.statusBreakdown?.['Note Initiate']?.amountPaisa || 0)}
              </div>
              <p className="text-[11px] text-slate-500">
                Draft notes pending submission
              </p>
            </div>

            {/* Stage 3: Bill Submit To Accounts */}
            <div className="p-4 rounded-xl border border-blue-200/70 bg-blue-50/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-900 flex items-center space-x-1.5">
                  <Send className="w-3.5 h-3.5 text-blue-600" />
                  <span>3. Bill Submit To Accounts</span>
                </span>
                <Badge variant="info">
                  {bills?.statusBreakdown?.['Bill Submit To Accounts']?.count || 0}
                </Badge>
              </div>
              <div className="text-xl font-bold text-slate-900">
                {formatBDT(bills?.statusBreakdown?.['Bill Submit To Accounts']?.amountPaisa || 0)}
              </div>
              <p className="text-[11px] text-slate-500">
                Awaiting accounts payment clearance
              </p>
            </div>

            {/* Stage 4: Bill Paid */}
            <div className="p-4 rounded-xl border border-emerald-200/70 bg-emerald-50/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-900 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>4. Bill Paid</span>
                </span>
                <Badge variant="success">
                  {bills?.statusBreakdown?.['Bill Paid']?.count || 0}
                </Badge>
              </div>
              <div className="text-xl font-bold text-slate-900">
                {formatBDT(bills?.statusBreakdown?.['Bill Paid']?.amountPaisa || 0)}
              </div>
              <p className="text-[11px] text-slate-500">
                Successfully settled and archived
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two Column Layout: Recent Bills and Recent Todos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bills */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
                <Receipt className="w-4 h-4 text-blue-600" />
                <span>Recent Bills</span>
              </CardTitle>
              <Link
                href="/bills"
                className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center space-x-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100">
            {!bills?.recent || bills.recent.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No bills recorded yet.
              </div>
            ) : (
              bills.recent.map((bill) => (
                <div
                  key={bill._id}
                  className="p-4 hover:bg-slate-50/70 transition-colors flex items-center justify-between"
                >
                  <div className="space-y-0.5 min-w-0 pr-3">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {bill.userName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {bill.description}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {formatDate(bill.date)} • {bill.office?.name || 'Office'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-slate-900">
                      {formatBDT(bill.amountPaisa)}
                    </p>
                    <span className="text-[10px] text-slate-500">
                      {bill.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Todos */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
                <CheckSquare className="w-4 h-4 text-indigo-600" />
                <span>Recent Todos</span>
              </CardTitle>
              <Link
                href="/todos"
                className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center space-x-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100">
            {!todos?.recent || todos.recent.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No tasks added yet.
              </div>
            ) : (
              todos.recent.map((todo) => (
                <div
                  key={todo._id}
                  className="p-4 hover:bg-slate-50/70 transition-colors flex items-center justify-between"
                >
                  <div className="space-y-0.5 min-w-0 pr-3">
                    <p
                      className={`text-xs font-semibold truncate ${
                        todo.status === 'Done'
                          ? 'line-through text-slate-400'
                          : 'text-slate-800'
                      }`}
                    >
                      {todo.title}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Created {formatDate(todo.createdAt)}
                    </p>
                  </div>
                  <div>
                    {todo.status === 'Done' && (
                      <Badge variant="success" className="text-[10px] py-0">Done</Badge>
                    )}
                    {todo.status === 'Ongoing' && (
                      <Badge variant="info" className="text-[10px] py-0">Ongoing</Badge>
                    )}
                    {todo.status === 'Pending' && (
                      <Badge variant="warning" className="text-[10px] py-0">Pending</Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
