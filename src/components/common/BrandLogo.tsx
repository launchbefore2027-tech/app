import { useId, useState } from 'react';
import { cn } from '@/lib/utils';
import { useAppLogoUrl } from '@/hooks/useAppMetadata';

/** Tanishra "T" monogram drawn as SVG so it stays crisp and themable. */
export function BrandMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id={`bm-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6dc8f" />
          <stop offset="45%" stopColor="#d6a43f" />
          <stop offset="100%" stopColor="#8a5a14" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22.5" fill="none" stroke={`url(#bm-${id})`} strokeWidth="1.5" />
      <path
        d="M10 15.5c4.2-2.2 9-3 14-3s9.8.8 14 3c-1.6.2-3.4.9-5 2.2-2.9-1-6-1.4-9-1.4s-6.1.4-9 1.4c-1.6-1.3-3.4-2-5-2.2Z"
        fill={`url(#bm-${id})`}
      />
      <path
        d="M19.2 17.2v13.6c0 2.6-1.3 4.6-3.6 5.8h5.6c1-1.6 1.4-3.6 1.4-5.8V16.6ZM28.8 17.2v13.6c0 2.6 1.3 4.6 3.6 5.8h-5.6c-1-1.6-1.4-3.6-1.4-5.8V16.6Z"
        fill={`url(#bm-${id})`}
      />
    </svg>
  );
}

interface BrandLogoProps {
  className?: string;
  /** Force light text, for use on the dark vault surface */
  onDark?: boolean;
  compact?: boolean;
}

export function BrandLogo({ className, onDark, compact }: BrandLogoProps) {
  const uploadedLogo = useAppLogoUrl();
  const [failed, setFailed] = useState(false);

  // Admin-uploaded logo (app metadata) takes precedence when it loads
  if (uploadedLogo && !failed) {
    return (
      <img
        src={uploadedLogo}
        alt="Tanishra"
        onError={() => setFailed(true)}
        className={cn('h-10 w-auto object-contain', className)}
      />
    );
  }

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)} aria-label="Tanishra">
      <BrandMark className="h-9 w-9 shrink-0" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-xl font-semibold tracking-[0.04em]',
              onDark ? 'text-gold-bright' : 'text-gold-metal'
            )}
          >
            Tanishra
          </span>
          <span className={cn('mt-1 text-[9px] font-semibold uppercase tracking-[0.32em]', onDark ? 'text-white/50' : 'text-muted-foreground')}>
            Lucky Scratch
          </span>
        </span>
      )}
    </span>
  );
}
