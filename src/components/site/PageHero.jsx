import styles from './PageHero.module.css';

/** Shared header for the inner marketing pages (Templates, Colors, Fonts, Plan). */
export default function PageHero({ eyebrow, title, sub, children, id = 'page-title' }) {
  return (
    <header className={styles.hero}>
      <div className={styles.dotGrid} aria-hidden="true" />
      <div className={`wrap ${styles.inner}`}>
        {eyebrow && <span className="mini-pill-badge">{eyebrow}</span>}
        <h1 id={id} className={styles.title}>
          {title}
        </h1>
        {sub && <p className={styles.sub}>{sub}</p>}
        {children && <div className={styles.actions}>{children}</div>}
      </div>
    </header>
  );
}
