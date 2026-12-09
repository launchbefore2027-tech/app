import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export const LANDING_LINKS = [
  { href: '#lucky-scratch', label: 'Lucky Scratch' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#products', label: 'Products' },
  { href: '#faq', label: 'FAQ' },
];

export const scrollToHash = (hash: string) => {
  document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/** Guest navigation for the landing page. */
export function LandingNavbar() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-[background-color,border-color,box-shadow] duration-300',
        scrolled || open
          ? 'border-b border-border/70 bg-background/85 shadow-[0_8px_30px_-20px_rgba(0,0,0,0.35)] backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:h-[72px] lg:px-8">
        <Link to="/" aria-label="Tanishra home" className="shrink-0">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Sections">
          {LANDING_LINKS.map((l) => (
            <button
              key={l.href}
              type="button"
              onClick={() => scrollToHash(l.href)}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" onClick={() => navigate('/login')} className="hidden h-10 rounded-full px-4 sm:inline-flex">
            Log in
          </Button>
          <Button onClick={() => navigate('/register')} className="hidden h-10 rounded-full px-5 font-semibold sm:inline-flex">
            Get started
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/70 p-0 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-border/70 lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
              {LANDING_LINKS.map((l) => (
                <button
                  key={l.href}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    scrollToHash(l.href);
                  }}
                  className="rounded-xl px-3 py-3 text-left text-base font-medium text-foreground hover:bg-accent/60"
                >
                  {l.label}
                </button>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-3 sm:hidden">
                <Button variant="outline" className="h-11 rounded-full" onClick={() => navigate('/login')}>
                  Log in
                </Button>
                <Button className="h-11 rounded-full font-semibold" onClick={() => navigate('/register')}>
                  Get started
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
