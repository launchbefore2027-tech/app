import { Skeleton } from '@/components/ui/skeleton';

/**
 * Shape-matched placeholder for an app page (header + title + card grid), used
 * while a route chunk loads or the session is being verified.
 */
export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-background" aria-busy="true" aria-label="Loading">
      <div className="flex h-12 items-center justify-between border-b border-border px-4 sm:h-14 lg:h-[60px] lg:px-6">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6 lg:p-8">
        <div className="space-y-3">
          <Skeleton className="h-8 w-56 sm:w-72" />
          <Skeleton className="h-4 w-72 max-w-full sm:w-96" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
              <Skeleton className="h-40 w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
