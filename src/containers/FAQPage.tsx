import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, MessageSquare } from 'lucide-react';
import ResponsiveLayout from '@/components/layout';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { useFaqs } from '@/hooks/useFaqs';

const FAQPage: React.FC = () => {
  // Shared, cached list — revisiting this page doesn't hit the API again
  const { faqs, status, retry } = useFaqs();
  const loading = status === 'idle' || status === 'loading';

  return (
    <ResponsiveLayout contentHeight="max-h-none" disableScroll>
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">Help centre</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            Frequently asked questions
          </h1>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">
            Quick answers about tournaments, wallets, rewards and delivery.
          </p>
        </header>

        {loading && (
          <div className="space-y-3" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-[62px] w-full rounded-2xl" />)}
          </div>
        )}

        {status === 'error' && (
          <div className="rounded-2xl border border-border bg-card">
            <ErrorState description="We couldn't load the FAQs. Please try again." onRetry={retry} />
          </div>
        )}

        {status === 'success' && faqs.length === 0 && (
          <div className="rounded-2xl border border-border bg-card">
            <EmptyState icon={HelpCircle} title="No FAQs yet" description="Our team is preparing answers. Contact support if you need help now." />
          </div>
        )}

        {status === 'success' && faqs.length > 0 && (
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq) => (
              <AccordionItem
                key={faq._id}
                value={faq._id}
                className="rounded-2xl border border-border bg-card px-5 shadow-card transition-colors data-[state=open]:border-primary/40"
              >
                <AccordionTrigger className="gap-4 rounded-none bg-transparent px-0 py-4 text-left text-[15px] font-semibold text-foreground hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="whitespace-pre-line pb-4 text-sm leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}

        <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-secondary/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Still need help?</span> Our support team usually replies within a day.
          </p>
          <Button asChild variant="outline" className="h-10 gap-2 rounded-xl">
            <Link to="/feedback">
              <MessageSquare className="h-4 w-4" /> Contact support
            </Link>
          </Button>
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default FAQPage;
