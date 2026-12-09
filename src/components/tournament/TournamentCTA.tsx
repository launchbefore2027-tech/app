import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsAuthenticated, useTournamentNavigation } from '@/hooks/useAuth';
import { AnimatedCoin } from '@/components/visuals/AnimatedCoin';
import { useInViewport } from '@/hooks/useInViewport';

interface TournamentButtonProps {
  className?: string;
  label?: string;
  size?: 'md' | 'lg';
  /** Gentle breathing scale to draw the eye. Off for secondary placements. */
  pulse?: boolean;
}

/**
 * The one tournament entry point. Logged-in users go straight to /tournaments;
 * guests go to login and are returned to /tournaments after authenticating.
 */
export function TournamentButton({ className, label, size = 'md', pulse = true }: TournamentButtonProps) {
  const goToTournaments = useTournamentNavigation();
  const isAuthenticated = useIsAuthenticated();
  const reduce = useReducedMotion();
  const text = label ?? (isAuthenticated ? 'Enter Tournament' : 'Join a Tournament');

  return (
    <motion.button
      type="button"
      onClick={() => goToTournaments()}
      animate={pulse && !reduce ? { scale: [1, 1.035, 1] } : undefined}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        'group relative inline-flex items-center justify-center gap-2 rounded-full p-0 font-bold text-[#2a1a05]',
        size === 'lg' ? 'h-14 px-8 text-base' : 'h-12 px-6 text-sm',
        className
      )}
    >
      {/* Soft glow halo */}
      <span
        aria-hidden
        className="absolute -inset-1 rounded-full bg-[radial-gradient(closest-side,rgba(246,220,143,0.55),transparent)] opacity-70 blur-md transition-opacity group-hover:opacity-100"
      />
      <span aria-hidden className="sheen absolute inset-0 rounded-full bg-gold-metal shadow-gold ring-1 ring-[#fff3cf]/50" />
      <span className="relative z-[2] inline-flex items-center gap-2">
        <Trophy className="h-[18px] w-[18px]" strokeWidth={2.2} />
        {text}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.4} />
      </span>
    </motion.button>
  );
}

interface TournamentBannerProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  /** spotlight: large centered final CTA. banner: horizontal card */
  layout?: 'banner' | 'spotlight';
  ctaLabel?: string;
  children?: React.ReactNode;
}

/** Animated tournament promotion card (gold conic border, floating coins, shimmer CTA). */
export function TournamentBanner({ eyebrow = 'Live tournaments', title, description, className, layout = 'banner', ctaLabel, children }: TournamentBannerProps) {
  const spotlight = layout === 'spotlight';
  const reduce = useReducedMotion();
  const [ref, inView] = useInViewport<HTMLDivElement>();
  const animate = inView && !reduce;

  return (
    <motion.div
      ref={ref}
      data-animate={animate}
      initial={reduce ? false : { opacity: 0, scale: 0.96, y: 24 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={cn('border-gold-animated relative overflow-hidden rounded-[28px] text-white', className)}
    >
      <div className="bg-vault absolute inset-0" aria-hidden />
      {/* Moving gradient wash */}
      <motion.div
        aria-hidden
        className="absolute inset-0 opacity-60 [background:linear-gradient(115deg,transparent_20%,rgba(246,220,143,0.14)_40%,transparent_60%)] [background-size:250%_100%]"
        animate={animate ? { backgroundPosition: ['100% 0%', '-50% 0%'] } : undefined}
        transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
      />

      <div
        className={cn(
          'relative z-10 grid items-center gap-8 p-7 sm:p-10',
          spotlight ? 'justify-items-center text-center md:p-16' : 'md:grid-cols-[1fr_auto] md:gap-12 md:p-12'
        )}
      >
        <div className={cn(spotlight && 'mx-auto max-w-2xl')}>
          <div className={cn('mb-4 inline-flex items-center gap-2 rounded-full border border-[#e3b452]/30 bg-[#e3b452]/10 px-3 py-1', spotlight && 'mx-auto')}>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f6dc8f] opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#f6dc8f]" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f6dc8f]">{eyebrow}</span>
          </div>
          <h3 className={cn('text-balance font-display font-semibold leading-[1.08] tracking-tight', spotlight ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl')}>
            {title}
          </h3>
          {description && <p className={cn('mt-4 leading-relaxed text-white/65', spotlight ? 'text-base sm:text-lg' : 'text-sm sm:text-base')}>{description}</p>}
          {children}
          <div className={cn('mt-8 flex flex-wrap items-center gap-4', spotlight && 'justify-center')}>
            <TournamentButton size="lg" label={ctaLabel} />
          </div>
        </div>

        {!spotlight && (
          <div className="relative hidden h-48 w-48 md:block lg:h-56 lg:w-56" aria-hidden>
            <AnimatedCoin metal="gold" size="78%" className="absolute left-0 top-0" />
            <AnimatedCoin metal="silver" size="58%" className="absolute bottom-0 right-0" delay={1} duration={8} />
          </div>
        )}
      </div>

      {spotlight && (
        <>
          <AnimatedCoin metal="gold" size={96} className="absolute -left-6 top-10 hidden opacity-80 sm:block" plain delay={0.4} />
          <AnimatedCoin metal="silver" size={80} className="absolute -right-4 bottom-10 hidden opacity-80 sm:block" plain delay={1.4} />
        </>
      )}
    </motion.div>
  );
}
