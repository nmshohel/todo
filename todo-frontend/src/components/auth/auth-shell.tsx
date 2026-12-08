import React from 'react';
import { CheckCircle2, ShieldCheck, TrendingUp } from 'lucide-react';
import { Logo, LogoMark } from '@/components/brand/logo';

const highlights = [
  { icon: TrendingUp, title: 'Live financial overview', text: 'Track every bill from note to payment in one pipeline.' },
  { icon: CheckCircle2, title: 'Tasks that move', text: 'Keep todos, offices and organizations neatly organized.' },
  { icon: ShieldCheck, title: 'Private & secure', text: 'Your data is scoped to your account and protected end to end.' },
];

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-white">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-slate-950 lg:flex lg:flex-col lg:justify-between p-12 text-white">
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
        <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-brand-600/30 blur-[120px]" />
        <div className="absolute -bottom-48 right-0 h-[420px] w-[420px] rounded-full bg-violet-600/25 blur-[120px]" />

        <Logo dark className="relative" />

        <div className="relative max-w-md space-y-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-brand-200 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_theme(colors.emerald.400)]" />
              Your workspace, simplified
            </span>
            <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-balance">
              Manage bills and tasks with{' '}
              <span className="bg-gradient-to-r from-brand-300 to-violet-300 bg-clip-text text-transparent">
                clarity and control.
              </span>
            </h1>
          </div>
          <ul className="space-y-5">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-brand-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-sm text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          © {new Date().getFullYear()} Todo &amp; Bill Management Suite
        </p>
      </div>

      {/* Form panel */}
      <div className="relative flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-50/70 to-transparent lg:hidden" />
        <div className="relative w-full max-w-[400px] animate-fade-up">
          <LogoMark className="mb-8 h-11 w-11 lg:hidden" />
          <div className="mb-8 space-y-2">
            <h2 className="text-[28px] font-semibold tracking-tight text-slate-900">{title}</h2>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
          {footer && <div className="mt-8 text-center text-sm text-slate-500">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

export function FormField({
  label,
  error,
  children,
  hint,
}: {
  label: string;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[13px] font-medium text-slate-700">{label}</label>
        {hint}
      </div>
      {children}
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
