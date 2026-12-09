import { motion, useReducedMotion } from 'framer-motion';
import {
  BadgeCheck,
  Eye,
  FileText,
  Headphones,
  Lock,
  Sparkles,
  Ticket,
  Trophy,
  Truck,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { Container, Section } from '@/components/common/Container';
import { SectionHeader } from '@/components/common/SectionHeader';
import { Reveal, staggerContainer, staggerItem } from '@/components/common/Reveal';
import { TournamentButton } from '@/components/tournament/TournamentCTA';
import { CoinFace } from '@/components/visuals/AnimatedCoin';
import { useInViewport } from '@/hooks/useInViewport';

const STEPS = [
  { icon: UserPlus, title: 'Create your account', text: 'Sign up with your mobile number or email and verify with a one-time code.' },
  { icon: Wallet, title: 'Add funds securely', text: 'Top up your wallet via UPI. Every payment is verified before it is credited.' },
  { icon: Ticket, title: 'Join a tournament', text: 'Pick a live tournament and buy tickets — each one is a Lucky Scratch card.' },
  { icon: Sparkles, title: 'Scratch & claim', text: 'Reveal your prize instantly, claim it to your wallet and redeem as coins.' },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works">
      <Container>
        <SectionHeader eyebrow="How it works" title="From sign-up to gold in four steps" description="Simple, transparent and entirely on your phone." />
        <motion.ol
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
        >
          {/* Connector line on desktop */}
          <div aria-hidden className="absolute left-[12%] right-[12%] top-[38px] hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent lg:block" />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <motion.li
              key={title}
              variants={staggerItem}
              className="group relative rounded-2xl border border-border bg-card p-6 shadow-card transition-colors hover:border-primary/40"
            >
              <div className="relative mb-5 flex items-center justify-between">
                <span className="relative flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-gold-metal text-[#2a1a05] shadow-gold transition-transform duration-300 group-hover:-translate-y-1">
                  <Icon className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <span className="font-display text-4xl font-semibold text-foreground/10">0{i + 1}</span>
              </div>
              <h3 className="text-lg font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </motion.li>
          ))}
        </motion.ol>
      </Container>
    </Section>
  );
}

const TRUST_ITEMS = [
  { icon: BadgeCheck, title: 'Certified purity', text: '24K 999.9 gold and 999 fine silver, minted under the Tanishra mark.' },
  { icon: Eye, title: 'Transparent pricing', text: 'Per-gram rates are published openly — the price you see is the price you pay.' },
  { icon: Lock, title: 'Secure wallet', text: 'OTP sign-in, verified payments and a wallet that only you can draw from.' },
  { icon: Truck, title: 'Insured delivery', text: 'Redeemed coins ship fully insured and tamper-evident, straight to your door.' },
  { icon: FileText, title: 'Clear participation rules', text: 'Ticket price, ticket count and prize pool are shown before you join.' },
  { icon: Headphones, title: 'Responsive support', text: 'Questions about an order or a ticket? Our team is a message away.' },
];

export function TrustSection() {
  return (
    <Section className="bg-secondary/40">
      <Container>
        <SectionHeader
          eyebrow="Why Tanishra"
          title={
            <>
              Built on <span className="text-gold-metal">trust</span>, not luck alone
            </>
          }
          description="Chance decides what you reveal. Everything else is designed to be reliable, secure and transparent."
        />
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        >
          {TRUST_ITEMS.map(({ icon: Icon, title, text }) => (
            <motion.div
              key={title}
              variants={staggerItem}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/40"
            >
              <div aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle,hsl(42_80%_55%/0.18),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/25 bg-accent/60 text-primary">
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <h3 className="mt-5 text-base font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </Section>
  );
}

/** Tournament promotion #2 — a flipping ticket visual, distinct from the banner CTAs. */
export function TournamentTicketPromo() {
  const reduce = useReducedMotion();
  const [ticketRef, inView] = useInViewport<HTMLDivElement>();
  const animate = inView && !reduce;
  return (
    <Section className="overflow-hidden">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">Tournament spotlight</span>
          <h2 className="mt-3 text-balance font-display text-3xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-4xl md:text-[2.75rem]">
            Limited tickets. A shared prize pool. <span className="text-gold-metal">Your move.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Each tournament has a fixed number of tickets and a published prize pool of gold and silver. Once the tickets
            are gone, the tournament closes — so the earlier you play, the more cards are still in the game.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {['Fixed ticket price', 'Gold & silver prizes', 'Results in seconds'].map((t) => (
              <li key={t} className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-medium text-foreground">
                <Trophy className="h-4 w-4 shrink-0 text-primary" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <TournamentButton size="lg" pulse={false} label="Browse tournaments" />
          </div>
        </Reveal>

        <div className="relative mx-auto w-full max-w-md [perspective:1200px]">
          <div aria-hidden className="absolute inset-0 -z-10 scale-110 rounded-full bg-[radial-gradient(circle,hsl(42_80%_55%/0.25),transparent_65%)] blur-2xl" />
          <motion.div
            initial={reduce ? false : { rotateY: -80, opacity: 0 }}
            whileInView={{ rotateY: 0, opacity: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              ref={ticketRef}
              data-animate={animate}
              animate={animate ? { y: [0, -10, 0], rotateZ: [-1.5, 1, -1.5] } : undefined}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="border-gold-animated relative overflow-hidden rounded-[24px] text-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]"
            >
              <div className="bg-vault absolute inset-0" aria-hidden />
              <div className="relative grid grid-cols-[1fr_auto]">
                <div className="p-6 sm:p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/50">Tanishra · Lucky Scratch</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-gold-bright sm:text-3xl">Tournament Ticket</p>
                  <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">Prize pool</p>
                      <p className="mt-1 font-semibold">Gold + Silver</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">Result</p>
                      <p className="mt-1 font-semibold">Instant</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">Paid from</p>
                      <p className="mt-1 font-semibold">Your wallet</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">Card</p>
                      <p className="mt-1 font-semibold">Scratch to reveal</p>
                    </div>
                  </div>
                </div>
                {/* Perforated stub */}
                <div className="relative flex w-24 flex-col items-center justify-center gap-3 border-l-2 border-dashed border-white/15 px-3 sm:w-28">
                  <span aria-hidden className="absolute -left-[11px] -top-3 h-5 w-5 rounded-full bg-background" />
                  <span aria-hidden className="absolute -bottom-3 -left-[11px] h-5 w-5 rounded-full bg-background" />
                  <CoinFace metal="gold" plain className="h-14 w-14" />
                  <CoinFace metal="silver" plain className="h-10 w-10" />
                </div>
              </div>
              <div className="sheen relative h-14 bg-silver-metal">
                <p className="relative z-[2] flex h-full items-center justify-center text-xs font-bold uppercase tracking-[0.3em] text-[#2b2f36]">
                  Scratch here
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </Container>
    </Section>
  );
}
