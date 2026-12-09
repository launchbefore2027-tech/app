import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Clock, FileText, Mail, ShieldCheck } from 'lucide-react';
import ResponsiveLayout from '@/components/layout';
import { useIsAuthenticated } from '@/hooks/useAuth';
import { useAppMetadata } from '@/hooks/useAppMetadata';
import { cn } from '@/lib/utils';

export interface PolicySection {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface PolicyLayoutProps {
  title: string;
  description: string;
  lastUpdated: string;
  readMinutes: number;
  /** "The short version" bullets shown before the full text */
  summary: string[];
  sections: PolicySection[];
}

const POLICIES = [
  { to: '/terms', label: 'Terms', icon: FileText },
  { to: '/privacy', label: 'Privacy', icon: ShieldCheck },
];

/** Highlights the section currently being read in the table of contents. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      // Treat the band just below the sticky header as "being read"
      { rootMargin: '-80px 0px -65% 0px' }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return [active, setActive] as const;
}

const scrollToSection = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
};

function TocList({ sections, active, onSelect }: { sections: PolicySection[]; active: string; onSelect: (id: string) => void }) {
  return (
    <ol className="space-y-0.5">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            onClick={(e) => {
              e.preventDefault();
              onSelect(s.id);
            }}
            aria-current={active === s.id ? 'location' : undefined}
            className={cn(
              'flex gap-2.5 rounded-lg border-l-2 py-1.5 pl-3 pr-2 text-sm leading-snug transition-colors',
              active === s.id
                ? 'border-primary bg-accent/50 font-medium text-foreground'
                : 'border-transparent text-muted-foreground hover:bg-accent/30 hover:text-foreground'
            )}
          >
            <span className="w-4 shrink-0 text-right tabular-nums text-muted-foreground/70">{i + 1}</span>
            <span>{s.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Shared shell for Terms & Privacy: header, summary, table of contents, numbered sections. */
export function PolicyLayout({ title, description, lastUpdated, readMinutes, summary, sections }: PolicyLayoutProps) {
  const isAuthenticated = useIsAuthenticated();
  const { pathname, hash } = useLocation();
  const { metadata } = useAppMetadata();
  const supportEmail: string | undefined = metadata?.email_id;
  const [tocOpen, setTocOpen] = useState(false);
  const [ids] = useState(() => sections.map((s) => s.id));
  const [active, setActive] = useActiveSection(ids);

  // Deep links (/terms#refunds) land on the right section
  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  }, [hash]);

  const select = (id: string) => {
    // Collapse the mobile contents first so the scroll target is measured on the final layout
    flushSync(() => {
      setActive(id);
      setTocOpen(false);
    });
    scrollToSection(id);
  };

  return (
    <ResponsiveLayout contentHeight="max-h-none" disableScroll noPadding hideBottomNav={!isAuthenticated}>
      {/* Header */}
      <header className="border-b border-border bg-secondary/40">
        <div className="mx-auto w-full max-w-6xl px-5 pb-7 pt-6 sm:px-6 sm:pb-9 sm:pt-8 lg:px-8">
          <nav aria-label="Legal documents" className="inline-flex rounded-full border border-border bg-card p-1">
            {POLICIES.map(({ to, label, icon: Icon }) => {
              const current = pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  replace
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm',
                    current ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>

          <h1 className="mt-5 font-display text-[1.9rem] font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">{description}</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>
              Last updated <span className="font-semibold text-foreground">{lastUpdated}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {readMinutes} min read
            </span>
          </p>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-8 sm:px-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14 lg:px-8 lg:py-12">
        {/* Desktop: sticky table of contents */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="mb-3 pl-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">On this page</p>
            <TocList sections={sections} active={active} onSelect={select} />
          </div>
        </aside>

        <article className="min-w-0 max-w-[70ch]">
          {/* Mobile: collapsible contents */}
          <div className="mb-6 rounded-2xl border border-border bg-card lg:hidden">
            <button
              type="button"
              onClick={() => setTocOpen((v) => !v)}
              aria-expanded={tocOpen}
              aria-controls="policy-toc"
              className="flex w-full items-center justify-between rounded-2xl bg-transparent px-4 py-3 text-sm font-semibold text-foreground"
            >
              Contents · {sections.length} sections
              <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', tocOpen && 'rotate-180')} aria-hidden />
            </button>
            {tocOpen && (
              <div id="policy-toc" className="border-t border-border px-1 py-2">
                <TocList sections={sections} active={active} onSelect={select} />
              </div>
            )}
          </div>

          {/* The short version */}
          <div className="rounded-2xl border border-primary/25 bg-accent/40 p-4 sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">The short version</p>
            <ul className="mt-3 space-y-2">
              {summary.map((point) => (
                <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">This summary is for convenience. The full text below is what applies.</p>
          </div>

          {/* Full text */}
          <div className="mt-10 space-y-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-24">
                <h2 id={`${s.id}-title`} className="flex items-baseline gap-3 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                  <span className="font-display text-base font-semibold tabular-nums text-primary sm:text-lg">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </h2>
                <div className="policy-prose mt-3">{s.content}</div>
              </section>
            ))}
          </div>

          {/* Contact */}
          <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-foreground">Questions about this policy?</p>
              <p className="mt-1 text-sm text-muted-foreground">Our support team is happy to help.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {supportEmail && (
                <a
                  href={`mailto:${supportEmail}`}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Mail className="h-4 w-4" aria-hidden /> Email us
                </a>
              )}
              <Link
                to={isAuthenticated ? '/feedback' : '/login'}
                state={isAuthenticated ? undefined : { from: '/feedback' }}
                className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
              >
                Contact support
              </Link>
            </div>
          </div>
        </article>
      </div>
    </ResponsiveLayout>
  );
}
