import { useCallback, useEffect } from 'react';
import { useStoreActions, useStoreState } from 'easy-peasy';
import { getActiveFAQs, type FAQData } from '@/services/faqService';

type Status = 'idle' | 'loading' | 'success' | 'error';

// One request per session, shared by every component that shows FAQs (landing
// section, FAQ page, support page). StrictMode's double effect, re-renders and
// navigation all reuse the in-flight promise or the stored result.
let inflight: Promise<void> | null = null;

function useFaqLoader() {
  const setFaqs = useStoreActions((actions: any) => actions.setFaqs);
  const setStatus = useStoreActions((actions: any) => actions.setFaqStatus);

  return useCallback(() => {
    if (inflight) return inflight;
    setStatus('loading');
    inflight = getActiveFAQs()
      .then((res) => {
        const items = Array.isArray(res?.data) ? res.data.filter((f) => f?.question && f?.answer) : [];
        setFaqs(items);
        setStatus('success');
      })
      .catch((error) => {
        console.error('Error fetching FAQs:', error);
        setStatus('error');
      })
      .finally(() => {
        inflight = null;
      });
    return inflight;
  }, [setFaqs, setStatus]);
}

/** Admin-managed FAQs, fetched once on first use and cached in the store. */
export function useFaqs(): { faqs: FAQData[]; status: Status; retry: () => void } {
  const faqs: FAQData[] = useStoreState((state: any) => state.faqs);
  const status: Status = useStoreState((state: any) => state.faqStatus);
  const load = useFaqLoader();

  useEffect(() => {
    if (status === 'idle') load();
  }, [status, load]);

  return { faqs, status, retry: load };
}
