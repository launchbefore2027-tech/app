import { cn } from '@/lib/utils';

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md bg-foreground/[0.07]',
        // Light sweep reads as "loading" more naturally than a pulse
        'before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-foreground/[0.08] before:to-transparent motion-reduce:before:animate-none',
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
