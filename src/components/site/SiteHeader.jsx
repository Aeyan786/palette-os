'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import styles from './SiteHeader.module.css';

export const NAV_LINKS = [
  { href: '/templates', label: 'Templates' },
  { href: '/colors', label: 'Colors' },
  { href: '/fonts', label: 'Fonts' },
  { href: '/plan', label: 'Plan' },
];

export default function SiteHeader() {
  const { status, user } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const capsuleRef = useRef(null);
  const signedIn = status === 'authenticated';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (!capsuleRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const current = (href) => (pathname === href || pathname?.startsWith(`${href}/`) ? 'page' : undefined);
  const close = () => setMenuOpen(false);

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.container}>
        <div className={styles.capsule} ref={capsuleRef}>
          <Link className={styles.brand} href="/" aria-label="Palette OS home" aria-current={pathname === '/' ? 'page' : undefined}>
            <Image src="/assets/palette-os-mark.png" alt="" width={20} height={20} className={styles.mark} preload />
            <span className={styles.brandText}>Palette OS</span>
          </Link>
          <button
            type="button"
            className={styles.menuButton}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className={menuOpen ? styles.menuIconOpen : styles.menuIcon} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>

          {menuOpen && (
            <nav id="site-menu" className={styles.menu} aria-label="Site menu">
              <Link href="/" onClick={close} aria-current={pathname === '/' ? 'page' : undefined}>
                Home
              </Link>
              {NAV_LINKS.map((l) => (
                <Link key={l.href} href={l.href} onClick={close} aria-current={current(l.href)}>
                  {l.label}
                </Link>
              ))}
              <hr />
              <Link href="/studio" onClick={close}>
                Open the Studio
              </Link>
              {!signedIn && (
                <Link href="/login" onClick={close}>
                  Sign in
                </Link>
              )}
            </nav>
          )}
        </div>

        <nav className={styles.pills} aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} className={styles.pill} href={l.href} aria-current={current(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          {signedIn ? (
            <Link className={styles.start} href="/studio">
              <span className={styles.avatar} aria-hidden="true">
                {user.name.slice(0, 1)}
              </span>
              Open Studio
            </Link>
          ) : (
            <>
              <Link className={styles.signin} href="/login">
                Sign In
              </Link>
              <Link className={styles.start} href="/signup">
                Start for Free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
