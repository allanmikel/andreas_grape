'use client';

import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { DUR, EASE } from '@/lib/motion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(SplitText);
}

type Options = {
  /** Seconds before the first line starts rising. */
  delay?: number;
  /** Seconds between lines. */
  stagger?: number;
  duration?: number;
  /** Start paused, e.g. when a ScrollTrigger plays it later. */
  paused?: boolean;
};

/**
 * The site's one text entrance: each line rises out of its own mask while
 * its words sharpen from a soft blur. Lines are measured after web fonts
 * have loaded and re-split on resize (autoSplit), so wrapping is always the
 * real wrapping. Screen readers get the original sentence (aria: 'auto').
 *
 * Returns the SplitText so callers can revert it on cleanup, and a getter
 * for the current timeline (it is rebuilt on every re-split).
 */
export function splitReveal(el: HTMLElement, opts: Options = {}) {
  const { delay = 0, stagger = 0.1, duration = DUR.slow * 1.2, paused = false } = opts;
  let tl: gsap.core.Timeline | null = null;
  let played = !paused;

  const split = SplitText.create(el, {
    type: 'lines,words',
    mask: 'lines',
    linesClass: 'split-line',
    wordsClass: 'split-word',
    aria: 'auto',
    autoSplit: true,
    onSplit(self: SplitText) {
      const progress = tl?.progress() ?? 0;
      tl?.kill();
      gsap.set(el, { autoAlpha: 1 });
      tl = gsap.timeline({ delay, paused: !played });
      tl.from(self.lines, { yPercent: 110, duration, ease: EASE.out, stagger }, 0);
      tl.from(
        self.words,
        { autoAlpha: 0, filter: 'blur(8px)', duration: duration * 0.8, ease: EASE.out, stagger: stagger / 3 },
        0.05,
      );
      if (progress) tl.progress(progress);
      return tl;
    },
  });

  return {
    split,
    play() {
      played = true;
      tl?.play();
    },
    revert() {
      tl?.kill();
      split.revert();
    },
  };
}
