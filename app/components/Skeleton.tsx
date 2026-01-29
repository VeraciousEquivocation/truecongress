// Skeleton placeholder components for loading states

interface SkeletonProps {
  className?: string;
}

function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-slate-200 dark:bg-slate-700 rounded ${className}`}
      aria-hidden="true"
    />
  );
}

export function BillCardSkeleton() {
  return (
    <div
      className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-3 motion-safe:animate-pulse"
      aria-label="Loading bill card"
      role="status"
    >
      {/* Bill Info */}
      <div className="space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-5 w-20" />
      </div>

      {/* Agreement Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <Skeleton className="h-4 w-24" />
        <div className="flex gap-1">
          <Skeleton className="h-11 w-20 rounded-l-lg" />
          <Skeleton className="h-11 w-16" />
          <Skeleton className="h-11 w-24 rounded-r-lg" />
        </div>
      </div>

      {/* Weight Slider */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <Skeleton className="h-4 w-28" />
        <div className="flex items-center gap-3 flex-1">
          <Skeleton className="h-2 flex-1 rounded-lg" />
          <Skeleton className="h-11 w-14 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function BillListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4" role="status" aria-label="Loading bills">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <BillCardSkeleton key={i} />
        ))}
      </div>
      <span className="sr-only">Loading bill selections...</span>
    </div>
  );
}

export function ResultsTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-4" role="status" aria-label="Loading results">
      <Skeleton className="h-6 w-48" />

      {/* Desktop Table Skeleton */}
      <div className="hidden md:block space-y-2">
        {/* Header */}
        <div className="flex gap-2 py-3 px-2 border-b border-slate-200 dark:border-slate-700">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-2 py-3 px-2 border-b border-slate-100 dark:border-slate-700/50"
          >
            <Skeleton className="h-4 w-8" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-6 w-24 rounded" />
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-4 w-8" />
          </div>
        ))}
      </div>

      {/* Mobile Cards Skeleton */}
      <div className="md:hidden space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600 motion-safe:animate-pulse"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-12 rounded" />
                    <Skeleton className="h-4 w-8" />
                  </div>
                </div>
              </div>
              <div className="space-y-1 text-right">
                <Skeleton className="h-6 w-16 ml-auto" />
                <Skeleton className="h-3 w-12 ml-auto" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading congress results...</span>
    </div>
  );
}

export function PartyAveragesSkeleton() {
  return (
    <div
      className="space-y-4"
      role="status"
      aria-label="Loading party averages"
    >
      <Skeleton className="h-4 w-32" />
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-24 rounded" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading party averages...</span>
    </div>
  );
}

export function FullPageSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading page content">
      <PartyAveragesSkeleton />
      <Skeleton className="h-11 w-full rounded-lg" />
      <ResultsTableSkeleton />
      <span className="sr-only">Loading page...</span>
    </div>
  );
}
