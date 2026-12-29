import { useEffect, useState, type MouseEvent, type RefObject } from 'react';

const canHover = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Observes all `[data-reveal]` elements in the document and marks them `.is-visible`
 * once they enter the viewport. Also re-observes newly mounted dynamic sections.
 */
export function useScrollReveals() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

    if (reduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    // Watch for dynamically mounted revealed elements (e.g., filtered service cards)
    const mutationObserver = new MutationObserver(() => {
      document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.classList.add('is-visible');
        } else {
          observer.observe(el);
        }
      });
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);
}

/**
 * Scroll-spy returning the ID of the section currently closest to the upper viewport.
 */
export function useActiveSection(sectionIds: string[]): string {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const ratios = new Map<string, number>();

    const update = () => {
      if (window.scrollY < 160) {
        setActiveId('');
        return;
      }
      let bestId = '';
      let bestRatio = 0;
      sectionIds.forEach((id) => {
        const r = ratios.get(id) ?? 0;
        if (r > bestRatio) {
          bestRatio = r;
          bestId = id;
        }
      });
      if (bestId) setActiveId(bestId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.intersectionRatio);
        });
        update();
      },
      {
        rootMargin: '-18% 0px -42% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    window.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, [sectionIds]);

  return activeId;
}

/**
 * Directly updates a progress bar element's scaleX via rAF without triggering React re-renders.
 */
export function useScrollProgressBar(barRef: RefObject<HTMLDivElement | null>, onScrolledChange?: (scrolled: boolean) => void) {
  useEffect(() => {
    let rafId = 0;
    let lastScrolled = false;

    const tick = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const isScrolled = scrollTop > 18;
      if (isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        onScrolledChange?.(isScrolled);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [barRef, onScrolledChange]);
}

/**
 * Subtle cursor-tracking spotlight CSS variables (`--mx`, `--my`) for interactive cards.
 */
export function handleSpotlightMove(e: MouseEvent<HTMLElement>) {
  if (!canHover()) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
  e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
}
