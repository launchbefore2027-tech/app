import { useCallback, useMemo } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { cn } from '@/lib/utils';
import { AnimatedCoin } from './AnimatedCoin';
import { useInViewport } from '@/hooks/useInViewport';

// Deterministic pseudo-random so particles don't jump between renders
const seeded = (i: number) => {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

function useParallaxLayer(mx: MotionValue<number>, my: MotionValue<number>, depth: number) {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth);
  return { x, y };
}

interface GoldSilverVisualProps {
  className?: string;
  /** auth: full-bleed panel with its own background. hero: coin cluster only */
  variant?: 'auth' | 'hero';
  children?: React.ReactNode;
}

/**
 * Premium precious-metals illustration: floating gold & silver coins, orbit rings,
 * drifting particles and subtle pointer parallax. Transform/opacity animations only.
 */
export function GoldSilverVisual({ className, variant = 'auth', children }: GoldSilverVisualProps) {
  const [ref, inView] = useInViewport<HTMLDivElement>();
  // Treat offscreen like reduced motion: nothing animates when it can't be seen
  const reduce = useReducedMotion() || !inView;
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 20 });
  const my = useSpring(rawY, { stiffness: 60, damping: 20 });

  const back = useParallaxLayer(mx, my, -10);
  const mid = useParallaxLayer(mx, my, 16);
  const front = useParallaxLayer(mx, my, 28);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reduce || e.pointerType !== 'mouse') return;
      const rect = e.currentTarget.getBoundingClientRect();
      rawX.set((e.clientX - rect.left) / rect.width - 0.5);
      rawY.set((e.clientY - rect.top) / rect.height - 0.5);
    },
    [rawX, rawY, reduce]
  );

  const particles = useMemo(
    () =>
      Array.from({ length: variant === 'auth' ? 26 : 16 }, (_, i) => ({
        left: `${seeded(i) * 100}%`,
        top: `${seeded(i + 50) * 100}%`,
        size: 2 + seeded(i + 100) * 3,
        delay: seeded(i + 150) * 6,
        duration: 5 + seeded(i + 200) * 6,
        silver: i % 3 === 0,
      })),
    [variant]
  );

  const isAuth = variant === 'auth';

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      className={cn('relative isolate', isAuth && 'overflow-hidden bg-vault', className)}
    >
      {/* Slow-moving light pools */}
      {isAuth && (
        <>
          <motion.div
            aria-hidden
            className="absolute -left-1/4 top-[-10%] h-[60%] w-[70%] rounded-full bg-[radial-gradient(circle,rgba(227,180,82,0.28),transparent_65%)]"
            animate={reduce ? undefined : { x: ['0%', '12%', '0%'], y: ['0%', '8%', '0%'] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            aria-hidden
            className="absolute -right-1/4 bottom-[-15%] h-[65%] w-[75%] rounded-full bg-[radial-gradient(circle,rgba(200,206,214,0.16),transparent_65%)]"
            animate={reduce ? undefined : { x: ['0%', '-10%', '0%'], y: ['0%', '-6%', '0%'] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Fine grid texture */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
          />
        </>
      )}

      {/* Orbit rings */}
      <motion.div aria-hidden style={back} className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox="0 0 400 400"
          className={cn('absolute', isAuth ? 'h-[115%] max-h-[720px] w-auto' : 'h-full w-auto')}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="200" cy="200" r="190" fill="none" stroke="#e3b452" strokeOpacity="0.18" strokeWidth="0.8" strokeDasharray="2 8" />
          <circle cx="200" cy="200" r="150" fill="none" stroke="#c9ced6" strokeOpacity="0.14" strokeWidth="0.8" />
          <circle cx="200" cy="200" r="110" fill="none" stroke="#e3b452" strokeOpacity="0.22" strokeWidth="0.8" strokeDasharray="1 5" />
          <circle cx="200" cy="10" r="3" fill="#f6dc8f" fillOpacity="0.8" />
          <circle cx="350" cy="200" r="2.4" fill="#e4e7eb" fillOpacity="0.7" />
        </motion.svg>
      </motion.div>

      {/* Particles */}
      <div aria-hidden className="absolute inset-0">
        {particles.map((p, i) => (
          <motion.span
            key={i}
            className={cn('absolute rounded-full', p.silver ? 'bg-[#e4e7eb]' : 'bg-[#f6dc8f]')}
            style={{ left: p.left, top: p.top, width: p.size, height: p.size, boxShadow: p.silver ? '0 0 8px rgba(228,231,235,.7)' : '0 0 10px rgba(246,220,143,.8)' }}
            initial={{ opacity: 0.5 }}
            animate={reduce ? { opacity: 0.5, y: 0 } : { opacity: [0, 0.9, 0], y: [0, -24, -48] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
          />
        ))}
      </div>

      {/* Coin cluster */}
      <div className={cn('relative flex h-full w-full items-center justify-center', isAuth && 'pb-56')}>
        <div className={cn('relative', isAuth ? 'h-[min(52vh,420px)] w-[min(52vh,420px)]' : 'h-full w-full')}>
          <motion.div style={mid} className="absolute left-[4%] top-[10%] w-[52%]">
            <AnimatedCoin metal="gold" size="100%" delay={0} />
          </motion.div>
          <motion.div style={front} className="absolute bottom-[8%] right-[2%] w-[46%]">
            <AnimatedCoin metal="silver" size="100%" delay={1.2} duration={8} />
          </motion.div>
          <motion.div style={back} className="absolute right-[12%] top-[2%] w-[20%] opacity-90">
            <AnimatedCoin metal="gold" size="100%" plain delay={0.6} duration={6} />
          </motion.div>
          <motion.div style={front} className="absolute bottom-[4%] left-[14%] w-[16%] opacity-90">
            <AnimatedCoin metal="silver" size="100%" plain delay={2} duration={6.5} />
          </motion.div>
          <motion.div style={mid} className="absolute left-[-2%] bottom-[30%] w-[11%] opacity-80">
            <AnimatedCoin metal="gold" size="100%" plain motionStyle="spin" duration={9} />
          </motion.div>
        </div>
      </div>

      {children && <div className="absolute inset-x-0 bottom-0 z-10">{children}</div>}
    </div>
  );
}
