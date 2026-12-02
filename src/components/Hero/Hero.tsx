'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { content } from '@/lib/content';
import { useHeroMotion } from '@/hooks/useHeroMotion';
import styles from './Hero.module.scss';

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const depth = useRef<HTMLDivElement>(null);
  const develop = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  useHeroMotion({ section, curtain, depth, develop, copy, headline });

  return (
    <section ref={section} className={styles.hero} aria-labelledby="hero-headline">
      {/* Without JS nothing animates, so nothing may start hidden. */}
      <noscript>
        <style>{'[data-motion-hidden]{opacity:1!important;visibility:visible!important}'}</style>
      </noscript>

      <div ref={curtain} className={styles.portrait} aria-hidden="true">
        <div ref={depth} className={styles.depth}>
          <div ref={develop} className={styles.develop} data-motion-hidden>
            <Image
              src="/images/andreas_grape.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className={styles.portraitImg}
            />
          </div>
        </div>
      </div>

      <div ref={copy} className={styles.copy}>
        <h1 id="hero-headline" ref={headline} className={styles.headline} data-motion-hidden>
          {content.hero.sentence}
        </h1>

        {content.hero.ctas.length > 0 ? (
          <nav className={styles.ctas} aria-label="Primary">
            {content.hero.ctas.map((cta) => (
              <a key={cta.label} href={cta.href} className={styles.cta}>
                <span>{cta.label}</span>
                <span aria-hidden="true" className={styles.ctaArrow}>→</span>
              </a>
            ))}
          </nav>
        ) : null}
      </div>
    </section>
  );
}
