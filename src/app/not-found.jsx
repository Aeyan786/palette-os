import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main
      id="main-content"
      style={{ minHeight: '100dvh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 16, padding: 24, textAlign: 'center' }}
    >
      <span className="mini-pill-badge">404</span>
      <h1 className="display" style={{ fontSize: 'clamp(2.1rem, 5vw, 3.2rem)' }}>
        This color doesn’t exist.
      </h1>
      <p style={{ color: 'var(--ink-secondary)', maxWidth: 420 }}>The page you’re looking for has moved or never existed.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link href="/" className="btn btn-dark">
          Back to home
        </Link>
        <Link href="/studio" className="btn btn-light">
          Open the Studio
        </Link>
      </div>
    </main>
  );
}
