import Image from 'next/image';
import Link from 'next/link';
import FooterPalette from './FooterPalette';
import styles from './SiteFooter.module.css';

const COLUMNS = [
  {
    head: 'Product',
    links: [
      { href: '/templates', label: 'Templates' },
      { href: '/colors', label: 'Colors' },
      { href: '/fonts', label: 'Fonts' },
      { href: '/plan', label: 'Plan' },
    ],
  },
  {
    head: 'Studio',
    links: [
      { href: '/studio', label: 'Open the Studio' },
      { href: '/signup', label: 'Create account' },
      { href: '/login', label: 'Sign in' },
      { href: '/forgot-password', label: 'Reset password' },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.topGrid}>
          <div>
            <Link className={styles.lockup} href="/">
              <Image src="/assets/palette-os-mark.png" alt="" width={28} height={28} className={styles.mark} />
              <span className={styles.brand}>Palette OS</span>
            </Link>
            <p className={styles.tagline}>Join thousands of designers and product teams already using Palette OS to simplify their color workflow.</p>
          </div>

          <div className={styles.columns}>
            {COLUMNS.map((col) => (
              <nav key={col.head} className={styles.col} aria-label={col.head}>
                <span className={styles.colHead}>{col.head}</span>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className={styles.middleBar}>
          <span>© 2026 Palette OS, Inc. All rights reserved.</span>
          <span>
            Made with <span className={styles.heart}>♥</span> for designers worldwide
          </span>
        </div>
      </div>

      <div className={styles.hills}>
        <Image src="/assets/footer_rainbow_hills.jpg" alt="Rolling rainbow hills with cypress trees and a river" fill sizes="100vw" className={styles.hillsImg} />
      </div>

      <FooterPalette />
    </footer>
  );
}
