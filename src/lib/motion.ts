// GSAP side of the motion tokens in src/styles/variables.scss.
// Three durations, two curves — every animation on the site uses these.

export const DUR = {
  fast: 0.24,
  base: 0.52,
  slow: 1.1,
} as const;

export const EASE = {
  /** Signature curve: fast start, long soft landing (CSS: $ease-out). */
  out: 'expo.out',
  /** For movements that leave and arrive (CSS: $ease-in-out). */
  inOut: 'power4.inOut',
} as const;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isCoarsePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
