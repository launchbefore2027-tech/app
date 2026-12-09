import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ChevronDown, Lock, ShieldCheck, Truck } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { TournamentButton } from '@/components/tournament/TournamentCTA';
import { GoldSilverVisual } from '@/components/visuals/GoldSilverVisual';
import { scrollToHash } from './LandingNavbar';

const TRUST = [
  { icon: ShieldCheck, label: 'Certified 24K & 999 purity' },
  { icon: Truck, label: 'Insured doorstep delivery' },
  { icon: Lock, label: 'Secure, verified wallet' },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export function HeroSection({ withNavbarOffset = true }: { withNavbarOffset?: boolean }) {
  const reduce = useReducedMotion();

  return (
    <section
      className={
        'relative isolate overflow-hidden ' +
        (withNavbarOffset ? '-mt-16 pt-16 md:-mt-[72px] md:pt-[72px]' : '')
      }
    >
      {/* Background: ivory with gold light in light mode, vault black in dark mode */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_85%_10%,hsl(42_80%_60%/0.22),transparent_65%),radial-gradient(50%_50%_at_0%_100%,hsl(220_10%_70%/0.18),transparent_70%)] dark:bg-vault" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.35] [background-image:linear-gradient(hsl(var(--border))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border))_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)] dark:opacity-[0.12]"
      />

      <Container className="grid items-center gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:pb-24 lg:pt-16">
        <motion.div variants={container} initial={reduce ? false : 'hidden'} animate="show" className="relative z-10 text-center lg:text-left">
          <motion.div variants={item} className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/70 px-3.5 py-1.5 shadow-sm backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="text-xs font-semibold tracking-wide text-foreground">Lucky Scratch tournaments are live</span>
          </motion.div>

          <motion.h1
            variants={item}
            className="text-balance font-display text-[2.6rem] font-semibold leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-[4.25rem]"
          >
            Scratch, reveal &amp; win real{' '}
            <span className="text-gold-metal">gold</span> and{' '}
            <span className="text-silver-metal">silver</span>.
          </motion.h1>

          <motion.p variants={item} className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
            Join a Lucky Scratch tournament, scratch your digital cards and watch certified 24K gold and 999 silver land in
            your wallet — redeemable as minted coins delivered to your door.
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <TournamentButton size="lg" className="w-full sm:w-auto" />
            <button
              type="button"
              onClick={() => scrollToHash('#how-it-works')}
              className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full border border-border bg-card/70 px-7 text-base font-semibold text-foreground backdrop-blur transition-colors hover:border-primary/50 hover:text-primary sm:w-auto"
            >
              How it works
              <ChevronDown className="h-4 w-4" />
            </button>
          </motion.div>

          <motion.div variants={item} className="mt-8 flex flex-col items-center gap-2 lg:items-start">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Current rates</span>
            <PriceDisplay />
          </motion.div>

          <motion.ul variants={item} className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 lg:justify-start">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="h-4 w-4 text-primary" strokeWidth={1.8} />
                {label}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[420px] lg:max-w-[540px]"
        >
          <div aria-hidden className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,hsl(42_80%_60%/0.35),transparent_70%)] blur-2xl" />
          <GoldSilverVisual variant="hero" className="h-full w-full" />
        </motion.div>
      </Container>
    </section>
  );
}
