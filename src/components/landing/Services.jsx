import Icon from '@/components/ui/Icon';
import styles from './Services.module.css';

const SERVICES = [
  {
    icon: 'sparkle',
    title: 'Palette generation',
    text: 'Describe the product in plain words or start from a template. Shuffle freely; locked colors stay put.',
    points: ['Brief-based suggestions', 'Lock & shuffle', '20 curated templates'],
  },
  {
    icon: 'shield',
    title: 'Accessibility audits',
    text: 'Every text and UI pairing is scored against WCAG 2.2 and APCA while you edit, not after.',
    points: ['One-click contrast fixes', 'Color-blindness simulation', '3:1 checks for UI graphics'],
  },
  {
    icon: 'monitor',
    title: 'Real interface previews',
    text: 'Your palette and fonts run a marketing site and an analytics dashboard, at desktop or phone width.',
    points: ['Website & dashboard', 'Desktop & mobile widths', 'Role spotlight'],
  },
  {
    icon: 'sliders',
    title: 'Precise color editing',
    text: 'Edit in HEX, RGB, HSL or OKLCH, pick from an 11-step tonal scale, and lock the colors you want to keep.',
    points: ['HEX, RGB, HSL & OKLCH', '11-step tonal scales', 'Locked colors never change'],
  },
  {
    icon: 'type',
    title: 'Typography pairing',
    text: 'Curated heading and body pairings, previewed with your words and applied to your interface previews.',
    points: ['24 Google Fonts pairings', 'Live custom text', 'Fonts in your exports'],
  },
  {
    icon: 'code',
    title: 'Developer handoff',
    text: 'Copy or download tokens your engineers can paste, with hover, foreground and ring states already derived.',
    points: ['CSS variables', 'Tailwind v4 theme', 'JSON & W3C design tokens'],
  },
];

const STEPS = [
  { title: 'Brief', text: 'Start from words, a template or a single brand color.' },
  { title: 'Preview', text: 'See it on a real website and dashboard, instantly.' },
  { title: 'Check', text: 'Fix every failing pairing without losing your hue.' },
  { title: 'Ship', text: 'Export tokens and fonts straight into your codebase.' },
];

export default function Services() {
  return (
    <section className={styles.section} id="services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="section-badge-header center">
          <span className="mini-pill-badge">Services</span>
          <h2 id="services-title" className="display section-title">
            What we do for <em className="accent">your colors.</em>
          </h2>
          <p className="section-sub">Six services that take a palette from first idea to production code, in one place.</p>
        </div>

        <ul className={styles.grid}>
          {SERVICES.map((service, i) => (
            <li key={service.title} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={styles.icon}>
                  <Icon name={service.icon} size={20} />
                </span>
                <span className={styles.index} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <h3 className={styles.title}>{service.title}</h3>
              <p className={styles.text}>{service.text}</p>
              <ul className={styles.points}>
                {service.points.map((point) => (
                  <li key={point}>
                    <Icon name="check" size={13} strokeWidth={3} />
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className={styles.flow}>
          <h3 id="flow-title" className={styles.flowTitle}>
            From brief to shipped in <em className="accent">four steps.</em>
          </h3>
          <ol className={styles.steps}>
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</span>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
