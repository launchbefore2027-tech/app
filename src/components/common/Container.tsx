import { cn } from '@/lib/utils';

export function Container({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)} {...props}>
      {children}
    </div>
  );
}

export function Section({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn('relative scroll-mt-20 py-16 sm:py-20 lg:py-28', className)} {...props}>
      {children}
    </section>
  );
}
