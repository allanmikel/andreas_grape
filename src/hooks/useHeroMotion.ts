'use client';

import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitReveal } from './useSplitReveal';
import { EASE, prefersReducedMotion } from '@/lib/motion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

type Refs = {
  section: RefObject<HTMLElement | null>;
  /** Clip-path curtain layer. */
  curtain: RefObject<HTMLElement | null>;
  /** Parallax layer inside the curtain (oversized for travel). */
  depth: RefObject<HTMLElement | null>;
  /** Film-develop layer wrapping the image. */
  develop: RefObject<HTMLElement | null>;
  /** Headline + CTAs. */
  copy: RefObject<HTMLElement | null>;
  headline: RefObject<HTMLElement | null>;
};

/**
 * Everything that moves in the hero, on one timeline per concern:
 *
 *  1. Develop   — the portrait comes up like film in a tray: over-exposed,
 *                 soft and slightly too close, settling to sharp.
 *  2. Headline  — line-by-line masked rise (splitReveal).
 *  3. Curtain   — on scroll the portrait rolls up from the bottom while it
 *                 drifts slower than the page and pushes in a touch; the
 *                 headline lifts away at its own pace.
 */
export function useHeroMotion(refs: Refs) {
  useEffect(() => {
    const section = refs.section.current;
    const curtain = refs.curtain.current;
    const depth = refs.depth.current;
    const develop = refs.develop.current;
    const copy = refs.copy.current;
    const headline = refs.headline.current;
    if (!section || !curtain || !depth || !develop || !copy || !headline) return;

    if (prefersReducedMotion()) {
      gsap.set([develop, headline], { autoAlpha: 1 });
      return;
    }

    let reveal: ReturnType<typeof splitReveal> | null = null;
    let cancelled = false;

    const ctx = gsap.context(() => {
      // 1. Develop.
      gsap.fromTo(
        develop,
        { autoAlpha: 0, scale: 1.14, filter: 'brightness(2.4) blur(14px)' },
        {
          autoAlpha: 1,
          scale: 1,
          filter: 'brightness(1) blur(0px)',
          duration: 2.2,
          ease: EASE.out,
          clearProps: 'filter',
        },
      );

      // 3. Curtain + parallax + headline lift, all scrubbed by one trigger.
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(curtain, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)' }, 0)
        .fromTo(depth, { yPercent: 0, scale: 1 }, { yPercent: 14, scale: 1.08 }, 0)
        .fromTo(copy, { y: 0, autoAlpha: 1 }, { y: () => -window.innerHeight * 0.18, autoAlpha: 0, ease: 'power1.in' }, 0);
    }, section);

    // 2. Headline — after fonts so line breaks are measured on the real face.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      reveal = splitReveal(headline, { delay: 0.35, stagger: 0.11 });
    });

    return () => {
      cancelled = true;
      reveal?.revert();
      ctx.revert();
    };
  }, [refs.section, refs.curtain, refs.depth, refs.develop, refs.copy, refs.headline]);
}
