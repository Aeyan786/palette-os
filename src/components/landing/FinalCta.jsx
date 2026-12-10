import Link from 'next/link';
import styles from './FinalCta.module.css';

export default function FinalCta() {
  return (
    <section className={`${styles.section} center`} aria-labelledby="cta-title">
      <div className="wrap">
        <h2 id="cta-title" className={`display ${styles.title}`}>
          Make your palette <em className="accent">prove itself.</em>
        </h2>
        <p className={styles.sub}>Start designing accessible, cohesive interfaces with Palette OS today.</p>
        <Link className={styles.button} href="/studio">
          <span>Open the Studio</span>
          <span className={styles.sparkle} aria-hidden="true">
            ✦
          </span>
        </Link>
      </div>
    </section>
  );
}
