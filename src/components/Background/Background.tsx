import { content } from '@/lib/content';
import { Reveal } from '@/components/Reveal/Reveal';
import styles from '../Editorial/Editorial.module.scss';

export function Background() {
  const { eyebrow, milestones } = content.background;

  return (
    <section className={styles.section} aria-labelledby="background-title">
      <Reveal className={styles.inner}>
        <div>
          <h2 id="background-title" className={styles.eyebrow} data-reveal="fade">{eyebrow}</h2>
        </div>

        <div className={styles.body}>
          <ul className={styles.list}>
            {milestones.map((m, i) => (
              <li key={i} className={styles.row} data-reveal-row>
                <span className={styles.rowText}>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
