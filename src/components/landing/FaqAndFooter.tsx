import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Container, Section } from '@/components/common/Container';
import { SectionHeader } from '@/components/common/SectionHeader';
import { Reveal } from '@/components/common/Reveal';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Skeleton } from '@/components/ui/skeleton';
import { useFaqs } from '@/hooks/useFaqs';
import { useAppMetadata } from '@/hooks/useAppMetadata';
import { useIsAuthenticated, useTournamentNavigation } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { scrollToHash } from './LandingNavbar';

const DEFAULT_FAQS = [
  {
    q: 'What is Lucky Scratch?',
    a: 'Lucky Scratch is a tournament-based scratch card experience. Every tournament ticket you buy is a digital scratch card that reveals a gold or silver reward when scratched.',
  },
  {
    q: 'How do I join a tournament?',
    a: 'Create an account, add funds to your wallet via UPI, then open Tournaments and choose a live tournament. Buy one or more tickets and they appear as scratch cards right away.',
  },
  {
    q: 'What happens to the gold or silver I win?',
    a: 'Claimed rewards are credited by weight to your gold or silver wallet. From there you can redeem your balance as physical coins delivered to your address.',
  },
  {
    q: 'How are gold and silver prices decided?',
    a: 'Products are priced by weight using the current per-gram rate shown on the site. The rate applied is confirmed when you add items to your cart.',
  },
  {
    q: 'Is my money safe?',
    a: 'Sign-in uses one-time passwords, every wallet top-up is verified before it is credited, and only you can spend from or redeem your wallet balance.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Redeemed coins and store orders are dispatched with insured, tamper-evident packaging. You can track each order from My Orders once it is approved.',
  },
];

function FaqListSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-[62px] w-full rounded-2xl" />
      ))}
    </div>
  );
}

export function FaqSection() {
  // Shared, cached FAQ list: one request per session no matter how often this mounts
  const { faqs: remote, status } = useFaqs();
  const faqs = remote.length ? remote.map((f) => ({ q: f.question, a: f.answer })) : DEFAULT_FAQS;
  const loading = status === 'idle' || status === 'loading';

  return (
    <Section id="faq">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <SectionHeader
          align="left"
          className="lg:sticky lg:top-28 lg:self-start"
          eyebrow="FAQ"
          title="Questions, answered"
          description="Everything you need to know before your first scratch. Still curious? Reach out to our support team anytime."
        />
        <Reveal>
          {loading ? (
            <FaqListSkeleton />
          ) : (
            <Accordion type="single" collapsible defaultValue="item-0" className="space-y-3">
              {faqs.map((f, i) => (
                <AccordionItem
                  key={f.q}
                  value={`item-${i}`}
                  className="rounded-2xl border border-border bg-card px-5 shadow-card transition-colors data-[state=open]:border-primary/40"
                >
                  <AccordionTrigger className="gap-4 rounded-none bg-transparent px-0 py-5 text-left text-base font-semibold text-foreground hover:no-underline">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="whitespace-pre-line pb-5 text-sm leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </Reveal>
      </Container>
    </Section>
  );
}

/** Metadata stores the address as an object ({ street, city, … }); older records use a string. */
const formatAddress = (address: unknown): string => {
  if (!address) return '';
  if (typeof address === 'string') return address.trim();
  if (typeof address === 'object') {
    return Object.values(address as Record<string, unknown>)
      .filter((v): v is string | number => (typeof v === 'string' && v.trim() !== '') || typeof v === 'number')
      .map((v) => String(v).trim())
      .join(', ');
  }
  return '';
};

function FooterHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">{children}</h3>;
}

// py-1 keeps each link a comfortable ~28px touch target without tall stacks
const linkClass = 'inline-flex py-1 text-sm text-muted-foreground transition-colors hover:text-primary';

export function LandingFooter({ className }: { className?: string }) {
  const { metadata } = useAppMetadata();
  const isAuthenticated = useIsAuthenticated();
  const goToTournaments = useTournamentNavigation();
  const year = new Date().getFullYear();
  const address = formatAddress(metadata?.address);

  const contact = [
    metadata?.email_id && { icon: Mail, label: metadata.email_id, href: `mailto:${metadata.email_id}` },
    metadata?.mobile_number && { icon: Phone, label: metadata.mobile_number, href: `tel:${metadata.mobile_number}` },
    metadata?.available_timings && { icon: Clock, label: metadata.available_timings },
    address && { icon: MapPin, label: address },
  ].filter(Boolean) as { icon: typeof Mail; label: string; href?: string }[];

  return (
    <footer className={cn('border-t border-border bg-card/60', className)}>
      <Container className="grid gap-8 py-8 md:grid-cols-[1.1fr_1.6fr] md:gap-12 lg:py-10">
        {/* Brand + support details */}
        <div className="space-y-4">
          <BrandLogo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Lucky Scratch tournaments backed by certified 24K gold and 999 silver.
          </p>
          {contact.length > 0 && (
            <ul className="space-y-1.5">
              {contact.map(({ icon: Icon, label, href }) => (
                <li key={label} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Icon className="mt-[3px] h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.8} />
                  {href ? <a href={href} className="break-all hover:text-primary">{label}</a> : <span>{label}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6">
          <nav aria-label="Explore">
            <FooterHeading>Explore</FooterHeading>
            <ul>
              <li><button type="button" onClick={() => scrollToHash('#lucky-scratch')} className={cn(linkClass, 'p-0 py-1')}>Lucky Scratch</button></li>
              <li><button type="button" onClick={() => scrollToHash('#how-it-works')} className={cn(linkClass, 'p-0 py-1')}>How it works</button></li>
              <li><button type="button" onClick={() => goToTournaments()} className={cn(linkClass, 'p-0 py-1')}>Tournaments</button></li>
              <li><button type="button" onClick={() => scrollToHash('#faq')} className={cn(linkClass, 'p-0 py-1')}>FAQ</button></li>
            </ul>
          </nav>

          <nav aria-label="Account">
            <FooterHeading>Account</FooterHeading>
            <ul>
              {isAuthenticated ? (
                <>
                  <li><Link to="/my-account" className={linkClass}>My account</Link></li>
                  <li><Link to="/orders" className={linkClass}>My orders</Link></li>
                </>
              ) : (
                <>
                  <li><Link to="/login" className={linkClass}>Log in</Link></li>
                  <li><Link to="/register" className={linkClass}>Create account</Link></li>
                </>
              )}
              <li>
                <Link to={isAuthenticated ? '/feedback' : '/login'} state={isAuthenticated ? undefined : { from: '/feedback' }} className={linkClass}>
                  Contact support
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col gap-2 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{metadata?.all_rights_reserved || `© ${year} Tanishra. All rights reserved.`}</p>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link to="/terms" className="py-1 hover:text-primary">Terms</Link>
            <Link to="/privacy" className="py-1 hover:text-primary">Privacy</Link>
            <span>18+ · Play responsibly</span>
          </nav>
        </Container>
      </div>
    </footer>
  );
}
