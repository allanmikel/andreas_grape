'use client';

import { content } from '@/lib/content';
import { Reveal } from '@/components/Reveal/Reveal';
import { RevealTrigger } from '@/components/EditorialReveal/RevealTrigger';
import editorial from '../Editorial/Editorial.module.scss';
import styles from './NordicAngels.module.scss';

export function NordicAngels() {
  const { eyebrow, title, body, layers, link } = content.nordicAngelsOverview;
  const external = /^https?:\/\//.test(link.href);

  return (
    <section className={editorial.section} aria-labelledby="nordic-angels-title">
      <Reveal className={editorial.inner}>
        <div>
          <span className={editorial.eyebrow} data-reveal="fade">{eyebrow}</span>
          <h2 id="nordic-angels-title" className={editorial.title} data-reveal="split">{title}</h2>
        </div>

        <div className={editorial.body}>
          <p className={editorial.lead} data-reveal="fade">{body}</p>

          <ul className={editorial.list}>
            {layers.map((layer) => (
              <li key={layer.slug} className={editorial.row} data-reveal-row>
                <RevealTrigger item={layer} className={styles.rowTrigger}>
                  <span className={styles.rowName}>{layer.title}</span>
                  {layer.category ? (
                    <span className={styles.rowCategory}>{layer.category}</span>
                  ) : null}
                </RevealTrigger>
              </li>
            ))}
          </ul>

          <a
            data-reveal="fade"
            className={editorial.link}
            href={link.href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <span>{link.label}</span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
