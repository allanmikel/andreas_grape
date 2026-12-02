'use client';

import { FadeImage } from '@/components/FadeImage/FadeImage';
import type { Case } from '@/lib/content';
import { useReveal } from '@/components/EditorialReveal/useReveal';
import styles from './PortfolioCard.module.scss';

type Props = {
  item: Case;
  /** LCP candidate: passed to next/image as priority. Use only on the very
   *  first card of the very first chapter. */
  priority?: boolean;
  /** Skip lazy-loading without claiming LCP priority. Used for the next few
   *  cards in a chapter so step-machine transitions never reveal a card whose
   *  image is still mid-fetch. */
  eager?: boolean;
};

export function PortfolioCard({ item, priority, eager }: Props) {
  const { name, description, image, imageAlt, href, status, muted, reveal } = item;
  const external = /^https?:\/\//.test(href);
  const { open } = useReveal();
  const ariaLabel = `${name}. ${description} Status: ${status}.`;

  const inner = (
    <div className={styles.frame}>
      {image ? (
        <FadeImage
          src={image}
          alt={imageAlt ?? ''}
          fill
          sizes="(max-width: 767px) 100vw, 84vw"
          className={styles.image}
          priority={priority}
          loading={priority || eager ? 'eager' : 'lazy'}
        />
      ) : null}
      <div className={styles.veil} aria-hidden="true" />

      <div className={styles.meta}>
        {/* No years and no "Active" on the cards — only exits are marked. */}
        {status === 'Exit' ? (
          <span className={styles.status} data-status="exit">Exit</span>
        ) : null}
      </div>

      <div className={styles.body}>
        <h3 className={styles.name}><span className={styles.nameInner}>{name}</span></h3>
      </div>
    </div>
  );

  // Reveal-bearing cards open the editorial panel; pinned-scroll selectors
  // (data-card / data-active) and class hooks remain identical.
  if (reveal) {
    return (
      <button
        type="button"
        data-card
        data-muted={muted || undefined}
        data-active="false"
        className={styles.card}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        onClick={() => open({ ...reveal, image: reveal.image ?? image })}
      >
        {inner}
      </button>
    );
  }

  return (
    <a
      href={href}
      data-card
      data-muted={muted || undefined}
      data-active="false"
      className={styles.card}
      aria-label={ariaLabel}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {inner}
    </a>
  );
}
