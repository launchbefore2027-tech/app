import { useState } from 'react';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CoinFace } from './visuals/AnimatedCoin';

export interface TournamentCardProps {
    title: string;
    bannerImage?: string;
    status: "ACTIVE" | "INACTIVE" | "UPCOMING" | string;
    onEnter: () => void;
    ticketFee?: number;
    ticketsSold?: number;
    ticketsRemaining?: number;
    gold: number;
    silver: number;
    /** ISO date the tournament opened */
    startedAt?: string;
}

const formatCount = (n: number) => n.toLocaleString('en-IN');

// Up to 2 decimals, trailing zeros dropped, Indian grouping: 2 -> "2g", 1.5 -> "1.5g", 1250.25 -> "1,250.25g"
const formatGrams = (g: number) => `${g.toLocaleString('en-IN', { maximumFractionDigits: 2 })}g`;

/** Prize totals can arrive as strings or be missing on older tournaments; render those as 0. */
const toGrams = (value: unknown) => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
};

function StatusBadge({ tone, label }: { tone: 'live' | 'soon' | 'ended' | 'soldout'; label: string }) {
    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em]',
                tone === 'live' && 'bg-[hsl(var(--status-completed)/0.12)] text-[hsl(var(--status-completed))]',
                tone === 'soon' && 'bg-[hsl(var(--status-processing)/0.12)] text-[hsl(var(--status-processing))]',
                (tone === 'ended' || tone === 'soldout') && 'bg-muted text-muted-foreground'
            )}
        >
            {tone === 'live' && (
                <span className="relative flex h-1.5 w-1.5" aria-hidden>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
                </span>
            )}
            {label}
        </span>
    );
}

function PrizeChip({ metal, grams }: { metal: 'gold' | 'silver'; grams: number }) {
    return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-2 py-1 text-xs font-semibold text-foreground">
            <span className={cn('h-2.5 w-2.5 rounded-full ring-1 ring-black/10', metal === 'gold' ? 'bg-gold-metal' : 'bg-silver-metal')} aria-hidden />
            <span className="tabular-nums">{formatGrams(grams)}</span>
            <span className="font-medium text-muted-foreground">{metal === 'gold' ? 'Gold' : 'Silver'}</span>
        </span>
    );
}

/**
 * Compact tournament summary: identity + status, prize pool, then price, availability
 * and the CTA on one line. The CTA's overlay makes the whole card one click target.
 */
export default function TournamentCard({
    title,
    bannerImage,
    status,
    onEnter,
    ticketFee,
    ticketsSold = 0,
    ticketsRemaining = 0,
    gold,
    silver,
    startedAt,
}: TournamentCardProps) {
    const [imageFailed, setImageFailed] = useState(!bannerImage);
    const goldGrams = toGrams(gold);
    const silverGrams = toGrams(silver);

    const remaining = Math.max(0, ticketsRemaining);
    const ticketsTotal = ticketsSold + remaining;
    const soldPct = ticketsTotal > 0 ? Math.min(100, Math.round((ticketsSold / ticketsTotal) * 100)) : 0;
    const isEnded = status === 'INACTIVE';
    const isSoldOut = !isEnded && ticketsTotal > 0 && remaining === 0;
    const isUpcoming = status === 'UPCOMING';

    const badge = isEnded
        ? { tone: 'ended' as const, label: 'Ended' }
        : isSoldOut
            ? { tone: 'soldout' as const, label: 'Sold out' }
            : isUpcoming
                ? { tone: 'soon' as const, label: 'Soon' }
                : { tone: 'live' as const, label: 'Live' };

    const startedLabel = (() => {
        if (!startedAt) return null;
        const d = new Date(startedAt);
        return Number.isNaN(d.getTime()) ? null : format(d, 'd MMM yyyy');
    })();

    return (
        <article
            className={cn(
                'group relative flex h-full flex-col rounded-2xl border border-border bg-card p-3 shadow-card transition-[border-color,box-shadow,transform] duration-200 sm:p-4',
                isEnded
                    ? 'opacity-70'
                    : 'focus-within:border-primary/50 hover:-translate-y-0.5 hover:border-primary/40 motion-reduce:hover:translate-y-0'
            )}
        >
            {/* Identity */}
            <div className="flex gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-vault sm:h-16 sm:w-16">
                    {imageFailed ? (
                        <div className="flex h-full w-full items-center justify-center" aria-hidden>
                            <CoinFace metal="gold" plain className="h-9 w-9" />
                            <CoinFace metal="silver" plain className="-ml-4 mt-4 h-6 w-6" />
                        </div>
                    ) : (
                        <img
                            src={bannerImage}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            onError={() => setImageFailed(true)}
                            className="h-full w-full object-cover"
                        />
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 text-[15px] font-semibold leading-snug text-foreground sm:text-base">{title}</h3>
                        <StatusBadge {...badge} />
                    </div>
                    {startedLabel && (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                            <CalendarDays className="h-3 w-3" aria-hidden /> Since {startedLabel}
                        </p>
                    )}

                    <div className="mt-2 flex flex-wrap gap-1.5">
                        {goldGrams > 0 && <PrizeChip metal="gold" grams={goldGrams} />}
                        {silverGrams > 0 && <PrizeChip metal="silver" grams={silverGrams} />}
                        {goldGrams === 0 && silverGrams === 0 && (
                            <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-muted-foreground">Mystery rewards</span>
                        )}
                    </div>
                </div>
            </div>

            {/* Price · availability · CTA */}
            <div className="mt-3 flex items-end gap-3 border-t border-border pt-3">
                <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="text-muted-foreground">
                            <span className="text-sm font-bold tabular-nums text-foreground">
                                {ticketFee ? `₹${formatCount(ticketFee)}` : 'Free'}
                            </span>
                            {ticketFee ? ' / ticket' : ''}
                        </span>
                        {ticketsTotal > 0 && (
                            <span className="truncate tabular-nums text-muted-foreground">
                                <span className="font-semibold text-foreground">{formatCount(remaining)}</span> left
                            </span>
                        )}
                    </div>
                    {ticketsTotal > 0 && (
                        <div
                            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
                            role="progressbar"
                            aria-label="Tickets sold"
                            aria-valuenow={soldPct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        >
                            <div className="h-full rounded-full bg-gold-metal transition-[width] duration-500" style={{ width: `${soldPct}%` }} />
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    disabled={isEnded}
                    onClick={onEnter}
                    aria-label={isEnded ? `${title} has ended` : `${isSoldOut ? 'View' : 'Play'} ${title}`}
                    className={cn(
                        // after: overlay stretches the hit area over the whole card
                        'inline-flex h-9 shrink-0 items-center gap-1 rounded-lg px-3.5 text-sm font-semibold transition-colors after:absolute after:inset-0 after:rounded-2xl after:content-[""] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                        isEnded
                            ? 'cursor-not-allowed bg-muted text-muted-foreground'
                            : isSoldOut
                                ? 'border border-border bg-background text-foreground hover:bg-accent'
                                : 'bg-primary text-primary-foreground shadow-gold hover:bg-primary/90'
                    )}
                >
                    {isEnded ? 'Ended' : isSoldOut ? 'View' : 'Play'}
                    {!isEnded && <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />}
                </button>
            </div>
        </article>
    );
}
