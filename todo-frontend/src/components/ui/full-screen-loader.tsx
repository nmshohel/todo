import { LogoMark } from '@/components/brand/logo';

export function FullScreenLoader({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-5 p-4">
      <div className="relative">
        <span className="absolute inset-0 rounded-2xl bg-brand-500/30 blur-xl animate-pulse" />
        <LogoMark className="relative h-12 w-12 rounded-2xl" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="h-1 w-32 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-brand-500 to-violet-500 animate-[loader_1.1s_ease-in-out_infinite]" />
        </div>
        <p className="text-sm font-medium text-slate-500">{message}</p>
      </div>
      <style>{`@keyframes loader{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  );
}
