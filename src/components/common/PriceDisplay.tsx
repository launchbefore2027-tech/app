import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/utils/GeneralUtils';
import { useMetalPrices } from '@/hooks/useAppMetadata';
import { Skeleton } from '@/components/ui/skeleton';
import type { MetalType } from '@/lib/catalog';

export const formatPerGram = (value: number | null) => (value === null ? '—' : formatPrice(value));

function MetalDot({ metal, className }: { metal: MetalType; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10',
        metal === 'GOLD' ? 'bg-gold-metal' : 'bg-silver-metal',
        className
      )}
    />
  );
}

interface PriceDisplayProps {
  variant?: 'ticker' | 'cards';
  /** Render for the dark vault surface regardless of theme */
  onDark?: boolean;
  className?: string;
}

/**
 * Current gold & silver rates per gram with loading skeletons and a graceful
 * error/retry state. Never renders a placeholder number as if it were a real price.
 */
export function PriceDisplay({ variant = 'ticker', onDark, className }: PriceDisplayProps) {
  const { gold, silver, isLoading, isError, retry } = useMetalPrices();
  const items: { metal: MetalType; label: string; value: number | null; purity: string }[] = [
    { metal: 'GOLD', label: 'Gold', value: gold, purity: '24K' },
    { metal: 'SILVER', label: 'Silver', value: silver, purity: '999' },
  ];

  if (isError) {
    return (
      <div
        role="status"
        className={cn(
          'flex flex-wrap items-center gap-x-3 gap-y-1 text-sm',
          onDark ? 'text-white/70' : 'text-muted-foreground',
          className
        )}
      >
        <span>Rates are temporarily unavailable.</span>
        <button
          type="button"
          onClick={retry}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full p-0 text-sm font-semibold underline-offset-4 hover:underline',
            onDark ? 'text-[#f6dc8f]' : 'text-primary'
          )}
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </button>
      </div>
    );
  }

  if (variant === 'cards') {
    return (
      <div className={cn('grid grid-cols-2 gap-3', className)}>
        {items.map((item) => (
          <div
            key={item.metal}
            className={cn(
              'relative overflow-hidden rounded-2xl border p-4',
              onDark ? 'border-white/10 bg-white/[0.04]' : 'border-border bg-card shadow-card'
            )}
          >
            <div className="flex items-center gap-2">
              <MetalDot metal={item.metal} />
              <span className={cn('text-xs font-semibold uppercase tracking-[0.18em]', onDark ? 'text-white/60' : 'text-muted-foreground')}>
                {item.label} · {item.purity}
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              {isLoading ? (
                <Skeleton className={cn('h-7 w-24', onDark && 'bg-white/10')} />
              ) : (
                <AnimatePresence mode="wait">
                  <motion.span
                    key={item.value ?? 'na'}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      'font-display text-2xl font-semibold tabular-nums',
                      item.metal === 'GOLD'
                        ? onDark ? 'text-gold-bright' : 'text-gold-metal'
                        : onDark ? 'text-white' : 'text-silver-metal'
                    )}
                  >
                    {formatPerGram(item.value)}
                  </motion.span>
                </AnimatePresence>
              )}
              <span className={cn('text-xs', onDark ? 'text-white/50' : 'text-muted-foreground')}>/g</span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} aria-label="Current gold and silver rates per gram">
      {items.map((item) => (
        <div
          key={item.metal}
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs',
            onDark ? 'border-white/10 bg-white/[0.06] text-white' : 'border-border bg-card text-foreground'
          )}
        >
          <MetalDot metal={item.metal} className="h-2 w-2" />
          <span className={cn('font-semibold', onDark ? 'text-white/70' : 'text-muted-foreground')}>{item.label}</span>
          {isLoading ? (
            <Skeleton className={cn('h-3.5 w-14', onDark && 'bg-white/10')} />
          ) : (
            <span className="font-bold tabular-nums">
              {formatPerGram(item.value)}
              <span className={cn('ml-0.5 font-medium', onDark ? 'text-white/50' : 'text-muted-foreground')}>/g</span>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
