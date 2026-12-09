import { AlertTriangle, PackageOpen, RefreshCw, WifiOff, type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface StateViewProps {
  icon?: LucideIcon;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  /** compact: inline within a card/section; page: fills the viewport area */
  size?: 'compact' | 'default' | 'page';
  tone?: 'neutral' | 'danger';
}

function StateView({ icon: Icon = PackageOpen, title, description, action, className, size = 'default', tone = 'neutral' }: StateViewProps) {
  return (
    <motion.div
      role={tone === 'danger' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(
        'flex flex-col items-center justify-center text-center',
        size === 'compact' && 'gap-3 px-4 py-8',
        size === 'default' && 'gap-4 px-6 py-14',
        size === 'page' && 'min-h-[60vh] gap-5 px-6 py-16',
        className
      )}
    >
      <div
        className={cn(
          'relative flex items-center justify-center rounded-full border',
          size === 'compact' ? 'h-12 w-12' : 'h-16 w-16',
          tone === 'danger'
            ? 'border-destructive/25 bg-destructive/10 text-destructive'
            : 'border-primary/25 bg-accent/60 text-primary'
        )}
      >
        <Icon className={size === 'compact' ? 'h-5 w-5' : 'h-7 w-7'} strokeWidth={1.6} />
      </div>
      <div className="max-w-md space-y-1.5">
        <h3 className={cn('font-semibold text-foreground', size === 'compact' ? 'text-base' : 'text-lg')}>{title}</h3>
        {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </motion.div>
  );
}

export function EmptyState(props: StateViewProps) {
  return <StateView {...props} />;
}

const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

interface ErrorStateProps extends Omit<StateViewProps, 'title' | 'tone'> {
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/** API / network failure with an optional retry. Detects offline automatically. */
export function ErrorState({ title, description, onRetry, retryLabel = 'Try again', action, icon, ...props }: ErrorStateProps) {
  const offline = isOffline();
  return (
    <StateView
      {...props}
      tone="danger"
      icon={icon ?? (offline ? WifiOff : AlertTriangle)}
      title={title ?? (offline ? "You're offline" : 'Something went wrong')}
      description={
        description ??
        (offline
          ? 'Check your internet connection and try again.'
          : "We couldn't load this right now. Please try again in a moment.")
      }
      action={
        <>
          {onRetry && (
            <Button variant="outline" onClick={onRetry} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              {retryLabel}
            </Button>
          )}
          {action}
        </>
      }
    />
  );
}
