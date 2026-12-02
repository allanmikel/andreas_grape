'use client';

import { ReactLenis, useLenis } from 'lenis/react';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * One clock for scroll and motion.
 *
 * Lenis does not run its own requestAnimationFrame loop. GSAP's ticker drives
 * it instead, and every Lenis scroll event pushes ScrollTrigger forward in the
 * same frame. Pinned and scrubbed sections therefore read the exact scroll
 * position Lenis just painted — no one-frame lag, no shimmer.
 */
function ScrollSync() {
  const lenis = useLenis(() => ScrollTrigger.update());

  useEffect(() => {
    if (!lenis) return;
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(tick);
  }, [lenis]);

  return null;
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        autoRaf: false,
        // Lerp instead of a fixed duration: the page carries a little weight
        // and settles softly, however hard the wheel is flicked.
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.6,
        // Native scroll on touch — nothing beats the OS there.
        syncTouch: false,
      }}
    >
      <ScrollSync />
      {children}
    </ReactLenis>
  );
}
