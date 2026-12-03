'use client';

import { useEffect, useSyncExternalStore, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Pin a chapter section while the page-scroll drives the inner card track.
 *
 *   Desktop / fine pointer:  scrubbed horizontal translate. Every frame, each
 *                            card gets two CSS variables from its distance to
 *                            the viewport centre:
 *                              --focus  0 (far) → 1 (centred)
 *                              --shift  -1 (left) → 1 (right)
 *                            CSS turns those into scale, light, saturation
 *                            and the inner image parallax, so cards breathe
 *                            continuously instead of snapping between states.
 *   Mobile / coarse pointer: no pin. Cards flow as a vertical sequence on
 *                            native scroll; an IntersectionObserver marks
 *                            the centred one active.
 *
 * Both paths keep [data-active] on the most-centred card (drives the name
 * and description reveal); desktop also drives the header's progress
 * hairline (--progress on the section).
 * No-op under prefers-reduced-motion.
 */
// Touch vs mouse decides the whole scroll set-up (pinned horizontal track vs
// native vertical stack). Subscribe to it so switching device mode — dev
// tools, a resized window, a tablet docking a mouse — rebuilds the set-up
// instead of leaving the page in the wrong mode until a reload.
const COARSE = '(pointer: coarse)';
function subscribePointer(cb: () => void) {
  const mq = window.matchMedia(COARSE);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}
const getCoarse = () => window.matchMedia(COARSE).matches;
const getCoarseServer = () => false;

export function usePinnedHorizontalScroll(
  sectionRef: RefObject<HTMLElement | null>,
  trackRef: RefObject<HTMLElement | null>,
  cardSelector = '[data-card]',
) {
  const coarse = useSyncExternalStore(subscribePointer, getCoarse, getCoarseServer);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const cards = Array.from(track.querySelectorAll<HTMLElement>(cardSelector));
    if (!cards.length) return;

    let activeIndex = -1;
    const setActive = (next: number) => {
      const clamped = Math.min(cards.length - 1, Math.max(0, next));
      if (clamped === activeIndex) return;
      activeIndex = clamped;
      for (let i = 0; i < cards.length; i++) {
        cards[i].dataset.active = i === clamped ? 'true' : 'false';
      }
    };

    if (coarse) {
      const io = new IntersectionObserver(
        (entries) => {
          let best: IntersectionObserverEntry | null = null;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            if (!best || entry.intersectionRatio > best.intersectionRatio) best = entry;
          }
          if (!best) return;
          setActive(cards.indexOf(best.target as HTMLElement));
        },
        { rootMargin: '-35% 0px -35% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
      );
      for (const card of cards) io.observe(card);
      setActive(0);

      // Mark the sticky chapter header while it is stuck to the top. On iPhone
      // Safari the page is drawn behind the status bar, above the point where
      // the header sticks; while stuck the header extends its frosted strip
      // up into that area (CSS: .header[data-stuck]::before) so no content
      // shows through a gap above it.
      const header = section.querySelector<HTMLElement>('header');
      let stuckRaf = 0;
      const checkStuck = () => {
        stuckRaf = 0;
        if (!header) return;
        const r = header.getBoundingClientRect();
        const sectionBottom = section.getBoundingClientRect().bottom;
        const stuck = r.top <= 0.5 && sectionBottom > r.height;
        if ((header.dataset.stuck === 'true') !== stuck) {
          header.dataset.stuck = stuck ? 'true' : 'false';
        }
      };
      const onScroll = () => {
        if (!stuckRaf) stuckRaf = requestAnimationFrame(checkStuck);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      checkStuck();

      // The page just changed shape (e.g. switched from the pinned desktop
      // layout); let every other scroll animation re-measure.
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(raf);
        cancelAnimationFrame(stuckRaf);
        window.removeEventListener('scroll', onScroll);
        if (header) delete header.dataset.stuck;
        io.disconnect();
      };
    }

    // --- Desktop ------------------------------------------------------- //
    track.style.willChange = 'transform';
    gsap.set(track, { force3D: true, x: 0 });

    // Card centres relative to the track, cached on refresh so the per-frame
    // update does arithmetic only — no layout reads while scrolling.
    let centres: number[] = [];
    let half = window.innerWidth / 2;
    const measure = () => {
      half = window.innerWidth / 2;
      centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
    };

    const paint = () => {
      const x = gsap.getProperty(track, 'x') as number;
      const reach = half * 1.15;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < cards.length; i++) {
        const offset = centres[i] + x - half;
        const dist = Math.abs(offset);
        const t = Math.min(1, dist / reach);
        // Ease the falloff so the centred card holds full focus a moment.
        const focus = 1 - t * t * (3 - 2 * t);
        cards[i].style.setProperty('--focus', focus.toFixed(4));
        cards[i].style.setProperty('--shift', Math.max(-1, Math.min(1, offset / reach)).toFixed(4));
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      setActive(best);
    };

    let rafId = 0;

    const ctx = gsap.context(() => {
      const horizontal = () => Math.max(0, track.scrollWidth - window.innerWidth);

      gsap.to(track, {
        x: () => -horizontal(),
        ease: 'none',
        force3D: true,
        onUpdate: paint,
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${horizontal()}`,
          pin: true,
          // Lenis already smooths the wheel; a short scrub just rounds off
          // the last pixels without adding perceptible lag.
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          fastScrollEnd: true,
          onUpdate: (self) => section.style.setProperty('--progress', self.progress.toFixed(4)),
          onRefresh: (self) => {
            measure();
            section.style.setProperty('--progress', self.progress.toFixed(4));
            paint();
          },
        },
      });

      measure();
      paint();

      rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    }, section);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      track.style.willChange = '';
      for (const c of cards) {
        c.style.removeProperty('--focus');
        c.style.removeProperty('--shift');
      }
    };
  }, [sectionRef, trackRef, cardSelector, coarse]);
}
