import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import styles from './ToolCards.module.css';

/**
 * Entry points into the product, laid out like a tool index: big title, one-line
 * pitch, an uppercase call to action. Tones only use the two brand colors.
 */
const TOOLS = [
  {
    href: '/studio',
    tone: 'primary',
    icon: 'palette',
    title: 'Studio',
    text: 'The full workspace: seven UI roles, live website and dashboard previews, contrast fixes and exports.',
    cta: 'Open the Studio',
    art: 'window',
  },
  {
    href: '/templates',
    tone: 'neutral',
    icon: 'grid',
    title: 'Templates',
    text: '20 curated palettes for SaaS, fashion, health, finance and more, each with the reasoning behind it.',
    cta: 'Browse templates',
    art: 'strips',
  },
  {
    href: '/colors',
    tone: 'soft',
    icon: 'droplet',
    title: 'Color playground',
    text: 'Change any color and watch a real interface repaint as you go. No account needed.',
    cta: 'Start painting',
    art: 'roles',
  },
  {
    href: '/colors#accessibility',
    tone: 'soft',
    icon: 'shield',
    title: 'Contrast checker',
    text: 'Every text and UI pairing scored against WCAG 2.2, with color-blindness simulation built in.',
    cta: 'Check contrast',
    art: 'ratio',
  },
  {
    href: '/fonts',
    tone: 'neutral',
    icon: 'type',
    title: 'Font pairings',
    text: 'Heading and body pairings you can preview with your own words, then apply in the Studio.',
    cta: 'Pair fonts',
    art: 'glyph',
  },
  {
    href: '/colors#tokens',
    tone: 'ink',
    icon: 'code',
    title: 'Token export',
    text: 'CSS variables, a Tailwind v4 theme, JSON or W3C design tokens, ready to paste.',
    cta: 'Get tokens',
    art: 'code',
  },
];

function Art({ kind }) {
  switch (kind) {
    case 'window':
      return (
        <span className={styles.artWindow}>
          <i />
          <i />
          <i />
          <b />
          <b />
          <em />
        </span>
      );
    case 'strips':
      return (
        <span className={styles.artStrips}>
          <span />
          <span />
          <span />
        </span>
      );
    case 'roles':
      return (
        <span className={styles.artRoles}>
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} />
          ))}
        </span>
      );
    case 'ratio':
      return (
        <span className={styles.artRatio}>
          <b>Aa</b> 18.9:1 <Icon name="check" size={13} strokeWidth={3} />
        </span>
      );
    case 'glyph':
      return <span className={styles.artGlyph}>Aa</span>;
    case 'code':
      return (
        <span className={styles.artCode}>
          --primary: <b>#eb3f27</b>;
        </span>
      );
    default:
      return null;
  }
}

export default function ToolCards() {
  return (
    <section className={styles.section} id="tools" aria-labelledby="tools-title">
      <div className="wrap">
        <div className="section-badge-header center">
          <span className="mini-pill-badge">Tools</span>
          <h2 id="tools-title" className="display section-title">
            Every color tool. <em className="accent">One workspace.</em>
          </h2>
          <p className="section-sub">Templates, Colors and Fonts are open to everyone. The Studio keeps your work when you are ready.</p>
        </div>

        <ul className={styles.grid}>
          {TOOLS.map((tool) => (
            <li key={tool.title}>
              <Link href={tool.href} className={`${styles.card} ${styles[tool.tone]}`}>
                <span className={styles.head}>
                  <span className={styles.icon}>
                    <Icon name={tool.icon} size={18} />
                  </span>
                  <span className={styles.art} aria-hidden="true">
                    <Art kind={tool.art} />
                  </span>
                </span>
                <span className={styles.title}>{tool.title}</span>
                <span className={styles.text}>{tool.text}</span>
                <span className={styles.cta}>
                  {tool.cta} <Icon name="arrowRight" size={14} strokeWidth={2.6} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
