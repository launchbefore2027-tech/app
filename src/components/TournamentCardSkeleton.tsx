import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors TournamentCard: thumbnail + title/prizes, then price/progress row and CTA. */
export function TournamentCardSkeleton() {
    return (
        <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-3 shadow-card sm:p-4" aria-hidden>
            <div className="flex gap-3">
                <Skeleton className="h-14 w-14 shrink-0 rounded-xl sm:h-16 sm:w-16" />
                <div className="flex-1 space-y-2.5 pt-0.5">
                    <div className="flex justify-between gap-3">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-4 w-10 rounded-full" />
                    </div>
                    <div className="flex gap-1.5">
                        <Skeleton className="h-6 w-20 rounded-md" />
                        <Skeleton className="h-6 w-20 rounded-md" />
                    </div>
                </div>
            </div>
            <div className="mt-3 flex items-end gap-3 border-t border-border pt-3">
                <div className="flex-1 space-y-2">
                    <div className="flex justify-between"><Skeleton className="h-4 w-20" /><Skeleton className="h-3 w-14" /></div>
                    <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
                <Skeleton className="h-9 w-16 rounded-lg" />
            </div>
        </div>
    );
}
