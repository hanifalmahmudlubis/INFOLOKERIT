import { RefreshCw } from 'lucide-react';

/** Skeleton meniru bentuk JobCard agar tidak terjadi layout shift (CLS). */
function SkeletonCard() {
  return (
    <div className="h-full rounded-2xl border border-line bg-white p-5" aria-hidden="true">
      <div className="flex animate-pulse items-center gap-3">
        <div className="size-10 shrink-0 rounded-xl bg-cream/60" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 rounded-full bg-cream" />
          <div className="h-3 w-1/4 rounded-full bg-cream/60" />
        </div>
      </div>
      <div className="mt-5 animate-pulse space-y-2">
        <div className="h-4 w-4/5 rounded-full bg-cream" />
        <div className="h-4 w-3/5 rounded-full bg-cream/60" />
      </div>
      <div className="mt-6 flex animate-pulse justify-between border-t border-line pt-4">
        <div className="h-4 w-24 rounded-full bg-cream/60" />
        <div className="h-4 w-14 rounded-full bg-cream/60" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-5" role="status" aria-label="Loading jobs">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
      <span className="sr-only">Loading jobs…</span>
    </div>
  );
}

export function EmptyState({ onReset }) {
  return (
    <div className="anim-item rounded-3xl border border-dashed border-line bg-page/60 px-6 py-16 text-center">
      <div aria-hidden="true" className="bg-earth-gradient mx-auto h-1.5 w-16 rounded-full" />
      <h2 className="mt-6 text-xl font-bold text-ink">No Matching Positions</h2>
      <p className="mt-1.5 text-sm text-ink/55">Please adjust or clear the filters.</p>
      <button
        type="button"
        onClick={onReset}
        className="focus-ring mt-6 inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition-all duration-200 hover:bg-accent-deep active:scale-95"
      >
        Clear filters
      </button>
    </div>
  );
}

export function ErrorFallback({ onRetry }) {
  return (
    <div role="alert" className="rounded-3xl border border-red-200 bg-red-50 p-10 text-center">
      <h2 className="text-xl font-bold text-red-800">Unable to Load Listings</h2>
      <p className="mt-1.5 text-sm text-red-700">Please check your connection and try again.</p>
      <button
        type="button"
        onClick={onRetry}
        className="focus-ring mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-red-700 ring-1 ring-red-200 transition-colors duration-150 hover:bg-red-100"
      >
        <RefreshCw size={16} strokeWidth={2.2} aria-hidden="true" /> Retry
      </button>
    </div>
  );
}
