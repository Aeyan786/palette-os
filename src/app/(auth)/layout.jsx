import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import styles from './auth.module.css';

const POINTS = ['Live website & dashboard previews', 'WCAG 2.2 contrast checks with one-click fixes', 'CSS, Tailwind, JSON & design-token exports'];

export default function AuthLayout({ children }) {
  return (
    <div className={styles.shell}>
      <aside className={styles.art}>
        <div className={styles.artMedia} aria-hidden="true">
          <Image src="/assets/hero_roses.jpg" alt="" fill loading="eager" sizes="(max-width: 960px) 1px, 44vw" className={styles.artImg} />
          <div className={styles.artShade} />
        </div>
        <Link href="/" className={styles.brand} aria-label="Palette OS home">
          <Image src="/assets/palette-os-mark.png" alt="" width={20} height={20} />
          Palette OS
        </Link>
        <div className={styles.artCopy}>
          <p className={styles.artTitle}>
            One platform.
            <br />
            <span className="accent">Every color outcome.</span>
          </p>
          <ul className={styles.points}>
            {POINTS.map((point) => (
              <li key={point}>
                <Icon name="check" size={14} strokeWidth={2.5} />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className={styles.panel} id="main-content">
        <div className={styles.top}>
          <Link href="/" className={`${styles.brand} ${styles.brandMobile}`} aria-label="Palette OS home">
            <Image src="/assets/palette-os-mark.png" alt="" width={20} height={20} />
            Palette OS
          </Link>
          <Link href="/" className={styles.back}>
            <Icon name="arrowLeft" size={14} /> Back to site
          </Link>
        </div>
        <div className={styles.formWrap}>{children}</div>
        <p className={styles.note}>
          <Icon name="info" size={13} /> Preview build: accounts are simulated and stay in this browser. No emails are sent.
        </p>
      </main>
    </div>
  );
}
