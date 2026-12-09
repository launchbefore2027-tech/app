import { useEffect, useRef, useState } from 'react';

/**
 * True while the element is on (or near) screen. Used to pause decorative
 * animations offscreen so the landing page stays smooth on low-end phones.
 */
export function useInViewport<T extends Element>(rootMargin = '120px') {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return [ref, inView] as const;
}
