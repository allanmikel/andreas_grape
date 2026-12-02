'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content } from '@/lib/content';
import { Reveal } from '@/components/Reveal/Reveal';
import { prefersReducedMotion } from '@/lib/motion';
import styles from './ContactFooter.module.scss';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * The closing bookend. The hero rolls its portrait away on the way in; the
 * footer rolls the second portrait back in on the way out — same curtain,
 * reversed, so the page opens and closes with one gesture.
 */
export function ContactFooter() {
  const { email, linkedin } = content.meta;
  const section = useRef<HTMLElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const depth = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = section.current;
    const c = curtain.current;
    const d = depth.current;
    if (!s || !c || !d || prefersReducedMotion()) return;

    // The curtain edge is set in whole pixels. A fractional clip edge is
    // re-anti-aliased differently every frame while scrolling, which reads
    // as a shimmering line along the top of the photo.
    const reveal = { p: 0 };
    let lastTop = -1;
    const setClip = () => {
      const top = Math.round(s.offsetHeight * (1 - reveal.p));
      if (top === lastTop) return;
      lastTop = top;
      c.style.clipPath = `inset(${top}px 0px 0px 0px)`;
    };

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: s,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
            onRefresh: () => {
              lastTop = -1;
              setClip();
            },
          },
        })
        .fromTo(reveal, { p: 0 }, { p: 1, onUpdate: setClip }, 0)
        .fromTo(d, { yPercent: -8, scale: 1.08, transformOrigin: '50% 0%' }, { yPercent: 0, scale: 1 }, 0);
      setClip();
    }, s);

    return () => {
      ctx.revert();
      c.style.clipPath = '';
    };
  }, []);

  return (
    <footer ref={section} className={styles.footer} aria-labelledby="contact-title">
      <div ref={curtain} className={styles.portrait} aria-hidden="true">
        <div ref={depth} className={styles.depth}>
          <Image
            src="/images/andreas_grape_bottom.png"
            alt=""
            fill
            sizes="100vw"
            className={styles.portraitImg}
          />
        </div>
      </div>

      <Reveal className={styles.inner}>
        <span className={styles.eyebrow} id="contact-title" data-reveal="fade">Contact</span>

        <div className={styles.actions} data-reveal="fade">
          <div className={styles.emailRow}>
            {/* Opens the visitor's mail app with the address already filled in. */}
            <a
              className={styles.email}
              href={`mailto:${email}`}
              aria-label={`Email Andreas Grape at ${email}`}
            >
              {email}
            </a>
          </div>

          <a
            className={styles.linkedin}
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Andreas Grape on LinkedIn"
          >
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" className={styles.linkedinIcon}>
              <path
                fill="currentColor"
                d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
              />
            </svg>
          </a>
        </div>

        <div className={styles.base} data-reveal="fade">
          <span>{content.footer.left}</span>
        </div>
      </Reveal>
    </footer>
  );
}
