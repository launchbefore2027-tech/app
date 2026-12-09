import { cn } from '@/lib/utils';
import { Reveal } from './Reveal';

interface SectionHeaderProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'center' | 'left';
  /** Use on the dark vault surface */
  onDark?: boolean;
  className?: string;
  action?: React.ReactNode;
}

export function SectionHeader({ eyebrow, title, description, align = 'center', onDark, className, action }: SectionHeaderProps) {
  const centered = align === 'center';
  return (
    <Reveal
      className={cn(
        'mb-10 md:mb-14',
        centered ? 'mx-auto max-w-2xl text-center' : 'flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
        className
      )}
    >
      <div className={cn(!centered && 'max-w-2xl')}>
        {eyebrow && (
          <div className={cn('mb-3 flex items-center gap-3', centered && 'justify-center')}>
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-primary/70" aria-hidden />
            <span className={cn('text-[11px] font-semibold uppercase tracking-[0.28em]', onDark ? 'text-[#e3b452]' : 'text-primary')}>
              {eyebrow}
            </span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-primary/70" aria-hidden />
          </div>
        )}
        <h2
          className={cn(
            'text-balance font-display text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl md:text-[2.75rem]',
            onDark ? 'text-white' : 'text-foreground'
          )}
        >
          {title}
        </h2>
        {description && (
          <p className={cn('mt-4 text-base leading-relaxed md:text-lg', onDark ? 'text-white/65' : 'text-muted-foreground')}>
            {description}
          </p>
        )}
      </div>
      {action && <div className={cn(centered && 'mt-6 flex justify-center')}>{action}</div>}
    </Reveal>
  );
}
