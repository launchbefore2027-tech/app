import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BadgeCheck, Lock, Trophy } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { GoldSilverVisual } from '@/components/visuals/GoldSilverVisual';
import { AnimatedCoin } from '@/components/visuals/AnimatedCoin';

interface AuthLayoutProps {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Shown above the title, e.g. "Sign in to join the tournament" */
  notice?: React.ReactNode;
}

const PANEL_POINTS = [
  { icon: Trophy, text: 'Live Lucky Scratch tournaments' },
  { icon: BadgeCheck, text: 'Certified 24K gold & 999 silver' },
  { icon: Lock, text: 'OTP-secured account & wallet' },
];

/** Split-screen auth shell: form on the left, animated precious-metal panel on the right. */
export function AuthLayout({ title, subtitle, children, footer, notice }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="relative flex min-h-svh flex-col">
        {/* Soft gold light behind the form */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 bg-[radial-gradient(60%_40%_at_0%_0%,hsl(42_80%_60%/0.14),transparent_70%)]" />

        <header className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
          <Link to="/" aria-label="Back to Tanishra home">
            <BrandLogo />
          </Link>
          <ThemeToggle />
        </header>

        {/* Compact branding strip on mobile instead of the full visual */}
        <div className="relative mx-5 mb-2 flex h-24 items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-vault px-5 text-white sm:mx-8 lg:hidden">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/55">Lucky Scratch</p>
            <p className="font-display text-lg font-semibold leading-tight">
              Win real <span className="text-gold-bright">gold</span> &amp; silver
            </p>
          </div>
          <div className="relative h-20 w-28 shrink-0">
            <AnimatedCoin metal="gold" size={64} className="absolute left-0 top-1" />
            <AnimatedCoin metal="silver" size={50} className="absolute bottom-0 right-0" delay={1} plain />
          </div>
        </div>

        <main className="relative z-10 flex flex-1 items-start justify-center px-5 py-6 sm:items-center sm:px-8 sm:py-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[420px]"
          >
            {notice && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-primary/25 bg-accent/50 px-4 py-3 text-sm text-accent-foreground">
                <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{notice}</span>
              </div>
            )}
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.1rem]">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>}
          </motion.div>
        </main>

        <div className="relative z-10 flex justify-center px-5 pb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
        </div>
      </div>

      <GoldSilverVisual variant="auth" className="sticky top-0 hidden h-svh lg:block">
        <div className="bg-gradient-to-t from-black/70 via-black/30 to-transparent px-10 pb-10 pt-24 text-white xl:px-14 xl:pb-14">
          <p className="max-w-md font-display text-3xl font-semibold leading-tight xl:text-4xl">
            Every scratch, a chance at <span className="text-gold-bright">pure gold</span>.
          </p>
          <ul className="mt-6 grid gap-3">
            {PANEL_POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/75">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5">
                  <Icon className="h-4 w-4 text-[#f6dc8f]" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </GoldSilverVisual>
    </div>
  );
}
