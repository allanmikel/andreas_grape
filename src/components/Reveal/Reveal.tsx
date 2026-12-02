'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitReveal } from '@/hooks/useSplitReveal';
import { DUR, EASE, prefersReducedMotion } from '@/lib/motion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

type Props = React.HTMLAttributes<HTMLDivElement> & { children: React.ReactNode };

/**
 * Scroll-entrance wrapper for editorial sections. Mark descendants with:
 *
 *   data-reveal="split"  heading — lines rise out of masks (as in the hero)
 *   data-reveal="fade"   block   — soft rise + fade
 *   data-reveal-row      ledger row — hairline draws left→right, then the
 *                        row's children rise in, staggered across every row
 *                        that enters together
 *
 * Each plays once. Reduced motion: everything is simply there.
 */
export function Reveal({ children, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const splits: ReturnType<typeof splitReveal>[] = [];
    const triggers: ScrollTrigger[] = [];
    let cancelled = false;

    const ctx = gsap.context(() => {
      // clamp(): elements near the very end of the page, which can never
      // scroll up to 88%, still trigger once the page bottoms out.
      const start = 'clamp(top 88%)';

      gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]', root).forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          y: 32,
          duration: DUR.slow,
          ease: EASE.out,
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: el, start, once: true },
        });
      });

      const rows = gsap.utils.toArray<HTMLElement>('[data-reveal-row]', root);
      if (rows.length) {
        const parts = rows.flatMap((r) => Array.from(r.children));
        gsap.set(rows, { '--line': 0 });
        gsap.set(parts, { autoAlpha: 0, y: 26 });
        ScrollTrigger.batch(rows, {
          start,
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, { '--line': 1, duration: DUR.slow * 1.3, ease: EASE.out, stagger: 0.09 });
            gsap.to(
              batch.flatMap((r) => Array.from(r.children)),
              {
                autoAlpha: 1, y: 0, duration: DUR.slow, ease: EASE.out, stagger: 0.05, delay: 0.08,
                // Hand transforms back to CSS so hover states work afterwards.
                clearProps: 'transform,opacity,visibility',
              },
            );
          },
        });
      }
    }, root);

    // Split headings wait for fonts so lines are measured on the real face.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      gsap.utils.toArray<HTMLElement>('[data-reveal="split"]', root).forEach((el) => {
        const r = splitReveal(el, { paused: true, stagger: 0.09 });
        splits.push(r);
        triggers.push(
          ScrollTrigger.create({ trigger: el, start: 'clamp(top 88%)', once: true, onEnter: () => r.play() }),
        );
      });
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      triggers.forEach((t) => t.kill());
      splits.forEach((s) => s.revert());
      ctx.revert();
    };
  }, []);

  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}
