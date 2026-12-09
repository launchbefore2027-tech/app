import { motion } from 'framer-motion';
import { ArrowRight, Gift, Wallet, Zap } from 'lucide-react';
import { Container, Section } from '@/components/common/Container';
import { Reveal, staggerContainer, staggerItem } from '@/components/common/Reveal';
import { ScratchDemoCard } from '@/components/visuals/ScratchDemoCard';
import { useTournamentNavigation } from '@/hooks/useAuth';

const POINTS = [
  { icon: Zap, title: 'Instant reveal', text: 'Every ticket is a digital scratch card. Scratch it and see your result on the spot.' },
  { icon: Wallet, title: 'Real metal, real wallet', text: 'Gold and silver you win is credited by weight to your Tanishra wallet.' },
  { icon: Gift, title: 'Redeem as coins', text: 'Claim your balance as Tanishra-minted coins, delivered fully insured.' },
];

export function ScratchHighlight() {
  const goToTournaments = useTournamentNavigation();

  return (
    <Section id="lucky-scratch" className="overflow-hidden">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative order-2 mx-auto w-full max-w-lg lg:order-1">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_40%,hsl(42_80%_55%/0.22),transparent_70%)]" />
          {/* No tilt/scale wrapper: canvas pointer mapping must stay exact */}
          <ScratchDemoCard />
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">What is Lucky Scratch?</span>
            <h2 className="mt-3 text-balance font-display text-3xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-4xl md:text-[2.75rem]">
              The thrill of a scratch card, the <span className="text-gold-metal">value of gold</span>.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
              Lucky Scratch turns tournament tickets into scratch cards backed by precious metal. No points to decode, no
              vouchers — just gold and silver you can hold.
            </p>
          </Reveal>

          <motion.ul
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            className="mt-8 space-y-5"
          >
            {POINTS.map(({ icon: Icon, title, text }) => (
              <motion.li key={title} variants={staggerItem} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-accent/60 text-primary">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </motion.li>
            ))}
          </motion.ul>

          <Reveal delay={0.1} className="mt-9">
            <button
              type="button"
              onClick={() => goToTournaments()}
              className="group inline-flex h-12 items-center gap-2 rounded-full border border-primary/40 bg-transparent px-6 text-sm font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Play for real
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
