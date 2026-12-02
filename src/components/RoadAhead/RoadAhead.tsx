import { content } from '@/lib/content';
import { Reveal } from '@/components/Reveal/Reveal';
import styles from '../Editorial/Editorial.module.scss';

export function RoadAhead() {
  const { eyebrow, items } = content.roadAhead;

  return (
    <section className={`${styles.section} ${styles.sectionOpen}`} aria-labelledby="road-ahead-title">
      <Reveal className={styles.inner}>
        <div>
          <h2 id="road-ahead-title" className={styles.eyebrow} data-reveal="fade">{eyebrow}</h2>
        </div>

        <div className={styles.body}>
          <ul className={styles.list}>
            {items.map((item, i) => (
              <li key={i} className={styles.row} data-reveal-row>
                <span className={styles.rowText}>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
