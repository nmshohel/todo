'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  CheckSquare,
  Receipt,
  Archive,
  BookOpen,
  Building2,
  Briefcase,
  LogOut,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { Logo } from '@/components/brand/logo';
import { FullScreenLoader } from '@/components/ui/full-screen-loader';

interface NavItem {
  name: string;
  shortName: string;
  href: string;
  icon: React.ElementType;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', shortName: 'Home', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Todos', shortName: 'Todos', href: '/todos', icon: CheckSquare },
    ],
  },
  {
    label: 'Finance',
    items: [
      { name: 'Bills', shortName: 'Bills', href: '/bills', icon: Receipt },
      { name: 'Archive Bills', shortName: 'Archive', href: '/archive-bills', icon: Archive },
      { name: 'Ledger', shortName: 'Ledger', href: '/ledger', icon: BookOpen },
    ],
  },
  {
    label: 'Directory',
    items: [
      { name: 'Offices', shortName: 'Offices', href: '/offices', icon: Building2 },
      { name: 'Organizations', shortName: 'Orgs', href: '/organizations', icon: Briefcase },
    ],
  },
];

const navItems = navSections.flatMap((s) => s.items);
const mobileQuickNavHrefs = ['/dashboard', '/bills', '/archive-bills', '/ledger'];

function getInitials(name?: string) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function Avatar({ name, className }: { name?: string; className?: string }) {
  return (
    <div
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-violet-600 text-xs font-semibold text-white ring-2 ring-white/10',
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}

function SidebarContent({
  pathname,
  userName,
  userEmail,
  onNavigate,
  onLogout,
  onClose,
}: {
  pathname: string;
  userName?: string;
  userEmail?: string;
  onNavigate?: () => void;
  onLogout: () => void;
  onClose?: () => void;
}) {
  return (
    <>
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/[0.06]">
        <Logo dark />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="px-4 pt-5">
        <Link
          href="/bills/create"
          onClick={onNavigate}
          className="group flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-brand-500 to-brand-600 text-sm font-medium text-white shadow-glow ring-1 ring-inset ring-white/15 transition-all hover:from-brand-400 hover:to-brand-600 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
          New Bill
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {navSections.map((section) => (
          <div key={section.label}>
            <p className="px-3 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all',
                      isActive
                        ? 'bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-brand-300 to-brand-500" />
                    )}
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px] shrink-0 transition-colors',
                        isActive ? 'text-brand-300' : 'text-slate-500 group-hover:text-slate-300'
                      )}
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        <div className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-white/[0.04]">
          <Avatar name={userName} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{userName}</p>
            <p className="truncate text-[11px] text-slate-400">{userEmail}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (isLoading) {
    return <FullScreenLoader message="Loading your workspace…" />;
  }

  if (!isAuthenticated) {
    return null;
  }

  const activeNavItem = navItems.find((item) => pathname.startsWith(item.href));
  const activeSection = navSections.find((s) => s.items.includes(activeNavItem as NavItem));
  const pageTitle = activeNavItem ? activeNavItem.name : 'Dashboard';
  const mobileQuickItems = navItems.filter((item) => mobileQuickNavHrefs.includes(item.href));
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <div className="min-h-screen bg-background flex overflow-x-clip">
      {/* Desktop sidebar (>= lg) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col bg-slate-950 text-slate-100">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,rgb(99_102_241/0.18),transparent_70%)]" />
        <div className="relative flex min-h-0 flex-1 flex-col">
          <SidebarContent
            pathname={pathname}
            userName={user?.name}
            userEmail={user?.email}
            onLogout={logout}
          />
        </div>
      </aside>

      {/* Mobile overlay */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm transition-opacity lg:hidden',
          mobileMenuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Mobile drawer */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[82vw] flex-col bg-slate-950 text-slate-100 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent
          pathname={pathname}
          userName={user?.name}
          userEmail={user?.email}
          onNavigate={() => setMobileMenuOpen(false)}
          onLogout={logout}
          onClose={() => setMobileMenuOpen(false)}
        />
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-11 items-center justify-between gap-3 border-b border-slate-200/70 bg-white/75 px-4 backdrop-blur-xl supports-[backdrop-filter]:bg-white/65 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="-ml-1 shrink-0 cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden touch-manipulation"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="hidden items-center gap-1.5 text-[10px] leading-none font-medium text-slate-400 sm:flex">
                <span>{activeSection?.label ?? 'Overview'}</span>
                <span className="text-slate-300">/</span>
                <span className="text-slate-500">{pageTitle}</span>
              </div>
              <h2 className="truncate text-sm font-semibold leading-tight tracking-tight text-slate-900 sm:text-[15px]">
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-500 shadow-soft md:inline-flex">
              {today}
            </span>
            <div className="lg:hidden">
              <Avatar name={user?.name} className="h-8 w-8 text-[11px] ring-slate-100" />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 pb-24 pt-3 sm:px-6 sm:pt-4 lg:px-8 lg:pb-10 animate-fade-up">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/70 bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-xl grid-cols-5">
          {mobileQuickItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                  isActive ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
                )}
              >
                {isActive && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-brand-500" />
                )}
                <span
                  className={cn(
                    'flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                    isActive && 'bg-brand-50'
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="max-w-full truncate px-1">{item.shortName}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
              mobileMenuOpen ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
            )}
          >
            <span className="flex h-7 w-12 items-center justify-center rounded-full">
              <Menu className="h-5 w-5" />
            </span>
            <span>More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
