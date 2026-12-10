import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import HeroCarousel from './HeroCarousel';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero} id="hero" aria-labelledby="hero-title">
      <div className={styles.dotGrid} aria-hidden="true" />

      <div className={styles.top}>
        <h1 id="hero-title" className={styles.title}>
          One platform.
          <br />
          Every color outcome.
        </h1>
      </div>

      <HeroCarousel />

      <div className={styles.bottom}>
        <p className={styles.tagline}>
          Don’t just pick colors. <em>Prove them.</em>
        </p>
        <div className={styles.ctas}>
          <Link className="btn btn-coral btn-lg" href="/studio">
            Open the Studio <Icon name="arrowRight" size={16} strokeWidth={2.4} />
          </Link>
          <Link className="btn btn-light btn-lg" href="/templates">
            Browse templates
          </Link>
        </div>
      </div>
    </section>
  );
}
