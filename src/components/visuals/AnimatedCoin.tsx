import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useInViewport } from '@/hooks/useInViewport';

type Metal = 'gold' | 'silver';

const PALETTE: Record<Metal, { hi: string; mid: string; low: string; deep: string; emboss: string; shadow: string; label: string }> = {
  gold: { hi: '#fff3cf', mid: '#e8bb55', low: '#b07a1f', deep: '#6f450b', emboss: '#fff6d8', shadow: '#5a3708', label: '999.9 FINE GOLD' },
  silver: { hi: '#ffffff', mid: '#d5dae0', low: '#8e959f', deep: '#4b5059', emboss: '#ffffff', shadow: '#3a3e45', label: '999 FINE SILVER' },
};

interface CoinFaceProps {
  metal?: Metal;
  className?: string;
  /** Hide the small engraved text (for tiny coins) */
  plain?: boolean;
}

/** Static, resolution-independent coin artwork with reeded edge and embossed mark. */
export function CoinFace({ metal = 'gold', className, plain }: CoinFaceProps) {
  const uid = useId().replace(/:/g, '');
  const c = PALETTE[metal];
  const face = `face-${uid}`;
  const rim = `rim-${uid}`;
  const shine = `shine-${uid}`;
  const arcTop = `arcT-${uid}`;
  const arcBottom = `arcB-${uid}`;
  const clip = `clip-${uid}`;

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs>
        <radialGradient id={face} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={c.hi} />
          <stop offset="38%" stopColor={c.mid} />
          <stop offset="78%" stopColor={c.low} />
          <stop offset="100%" stopColor={c.deep} />
        </radialGradient>
        <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c.hi} />
          <stop offset="30%" stopColor={c.low} />
          <stop offset="60%" stopColor={c.mid} />
          <stop offset="100%" stopColor={c.deep} />
        </linearGradient>
        <linearGradient id={shine} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clip}>
          <circle cx="100" cy="100" r="86" />
        </clipPath>
        <path id={arcTop} d="M 38 100 A 62 62 0 0 1 162 100" />
        <path id={arcBottom} d="M 44 104 A 56 56 0 0 0 156 104" />
      </defs>

      {/* Edge + reeding */}
      <circle cx="100" cy="100" r="98" fill={`url(#${rim})`} />
      <circle cx="100" cy="100" r="93.5" fill="none" stroke={c.deep} strokeOpacity="0.55" strokeWidth="5" strokeDasharray="1.6 2.2" />
      {/* Face */}
      <circle cx="100" cy="100" r="86" fill={`url(#${face})`} />
      <circle cx="100" cy="100" r="78" fill="none" stroke={c.emboss} strokeOpacity="0.55" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="76.5" fill="none" stroke={c.shadow} strokeOpacity="0.35" strokeWidth="0.8" />

      {/* Monogram, embossed: shadow pass + highlight pass */}
      <g transform="translate(100 98) scale(1.9) translate(-24 -24)">
        <g fill={c.shadow} fillOpacity="0.45" transform="translate(0.6 0.8)">
          <path d="M10 15.5c4.2-2.2 9-3 14-3s9.8.8 14 3c-1.6.2-3.4.9-5 2.2-2.9-1-6-1.4-9-1.4s-6.1.4-9 1.4c-1.6-1.3-3.4-2-5-2.2Z" />
          <path d="M19.2 17.2v13.6c0 2.6-1.3 4.6-3.6 5.8h5.6c1-1.6 1.4-3.6 1.4-5.8V16.6ZM28.8 17.2v13.6c0 2.6 1.3 4.6 3.6 5.8h-5.6c-1-1.6-1.4-3.6-1.4-5.8V16.6Z" />
        </g>
        <g fill={c.emboss} fillOpacity="0.85">
          <path d="M10 15.5c4.2-2.2 9-3 14-3s9.8.8 14 3c-1.6.2-3.4.9-5 2.2-2.9-1-6-1.4-9-1.4s-6.1.4-9 1.4c-1.6-1.3-3.4-2-5-2.2Z" />
          <path d="M19.2 17.2v13.6c0 2.6-1.3 4.6-3.6 5.8h5.6c1-1.6 1.4-3.6 1.4-5.8V16.6ZM28.8 17.2v13.6c0 2.6 1.3 4.6 3.6 5.8h-5.6c-1-1.6-1.4-3.6-1.4-5.8V16.6Z" />
        </g>
      </g>

      {!plain && (
        <g fontFamily="Manrope, sans-serif" fontWeight="700" letterSpacing="3.5" fill={c.shadow} fillOpacity="0.7">
          <text fontSize="11">
            <textPath href={`#${arcTop}`} startOffset="50%" textAnchor="middle">TANISHRA</textPath>
          </text>
          <text fontSize="8.5" letterSpacing="2.4">
            <textPath href={`#${arcBottom}`} startOffset="50%" textAnchor="middle">{c.label}</textPath>
          </text>
        </g>
      )}

      {/* Static specular highlight */}
      <g clipPath={`url(#${clip})`}>
        <ellipse cx="72" cy="58" rx="58" ry="26" fill="#fff" fillOpacity="0.18" transform="rotate(-28 72 58)" />
        <g transform="rotate(22 100 100)">
          <rect x="-60" y="-40" width="46" height="280" fill={`url(#${shine})`} className="coin-shine" />
        </g>
      </g>
    </svg>
  );
}

interface AnimatedCoinProps extends CoinFaceProps {
  size?: number | string;
  /** float: gentle bob + tilt. spin: continuous Y rotation. none: static */
  motionStyle?: 'float' | 'spin' | 'none';
  delay?: number;
  duration?: number;
}

/** Coin with lightweight transform-only motion. Respects reduced-motion. */
export function AnimatedCoin({ metal = 'gold', size = 120, motionStyle = 'float', delay = 0, duration, className, plain }: AnimatedCoinProps) {
  const reduce = useReducedMotion();
  const [ref, inView] = useInViewport<HTMLDivElement>();
  const animate =
    reduce || motionStyle === 'none' || !inView
      ? undefined
      : motionStyle === 'spin'
        ? { rotateY: [0, 360] }
        : { y: [0, -14, 0], rotateY: [-18, 18, -18], rotateZ: [-4, 3, -4] };

  return (
    <div ref={ref} className={cn('pointer-events-none relative select-none [perspective:800px]', className)} style={{ width: size, height: size }}>
      {/* Static contact shadow — cheaper than a CSS filter on a 3D-animated layer */}
      <div aria-hidden className="absolute inset-x-[14%] bottom-[-8%] h-[16%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.35),transparent)]" />
      <motion.div
        className="relative h-full w-full [transform-style:preserve-3d]"
        animate={animate}
        transition={{
          duration: duration ?? (motionStyle === 'spin' ? 6 : 7),
          delay,
          repeat: Infinity,
          ease: motionStyle === 'spin' ? 'linear' : 'easeInOut',
        }}
      >
        <CoinFace metal={metal} plain={plain} className="h-full w-full" />
      </motion.div>
    </div>
  );
}
