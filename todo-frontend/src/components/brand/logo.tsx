import { cn } from '@/lib/utils';

interface LogoMarkProps {
  className?: string;
}

/** Gradient brand mark used in the sidebar, auth screens and loaders. */
export function LogoMark({ className }: LogoMarkProps) {
  return (
    <div
      className={cn(
        'relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-400 via-brand-600 to-violet-700 text-white shadow-glow ring-1 ring-inset ring-white/20',
        className
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[55%] w-[55%]" aria-hidden>
        <path
          d="M4 12.5l4.5 4.5L20 6"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
    </div>
  );
}

export function Logo({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <div className={cn('flex items-center gap-3 min-w-0', className)}>
      <LogoMark />
      <div className="min-w-0 leading-tight">
        <p className={cn('truncate text-[15px] font-semibold tracking-tight', dark ? 'text-white' : 'text-slate-900')}>
          Todo &amp; Bill
        </p>
        <p className={cn('truncate text-[11px] font-medium', dark ? 'text-slate-400' : 'text-slate-500')}>
          Management Suite
        </p>
      </div>
    </div>
  );
}
