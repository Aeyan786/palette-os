'use client';

import Link from 'next/link';
import Dialog from '@/components/ui/Dialog';
import Icon from '@/components/ui/Icon';
import { ROLE_KEYS } from '@/lib/palette';
import { stashHandoff } from '@/lib/services/palettes';
import styles from './AuthPrompt.module.css';

/**
 * Why each advanced action needs an account. Keys double as the Studio "intent"
 * so the Studio can open the matching tool after sign-in.
 */
export const GATED_ACTIONS = {
  generate: {
    icon: 'sparkle',
    title: 'Get AI palette suggestions',
    reason: 'Describe your product in a sentence and the Studio suggests palettes that fit it. Apply one in a click; any color you lock stays as it is.',
  },
  scales: {
    icon: 'droplet',
    title: 'Open tonal scales',
    reason: 'The Studio expands every color into an 11-step OKLCH scale, so you can pick a lighter or darker step in one click.',
  },
  save: {
    icon: 'bookmark',
    title: 'Save this palette to your profile',
    reason: 'Saved palettes belong to your account, so you can reopen, rename, duplicate and export them whenever you need them.',
  },
  fix: {
    icon: 'wand',
    title: 'Fix contrast in one click',
    reason: 'The Studio adjusts the failing color’s lightness in OKLCH until the pair passes, without changing its hue.',
  },
  studio: {
    icon: 'palette',
    title: 'Continue in the Studio',
    reason: 'The Studio adds a precise picker, undo history, AI suggestions and file downloads. The palette you picked comes with you.',
  },
  fonts: {
    icon: 'type',
    title: 'Apply this pairing in the Studio',
    reason: 'The Studio sets these fonts on your website and dashboard previews and adds them to your CSS, Tailwind and token exports, saved with your palette.',
  },
};

const UNLOCKS = ['Palettes saved to your profile', 'AI suggestions, font pairings & tonal scales', 'Contrast fixes and CSS / JSON downloads'];

/**
 * Sign-in gate for advanced actions. Carries either a palette or, from the Fonts
 * page, a typography pairing (with `sample`: an "Aa" rendered in its heading font).
 */
export default function AuthPrompt({ intent, palette = null, typography = null, sample = null, onClose }) {
  const action = GATED_ACTIONS[intent] || GATED_ACTIONS.studio;
  const keep = () => stashHandoff(palette, intent, { typography });
  const next = encodeURIComponent('/studio');
  const carried = palette ? `“${palette.name}”` : `The ${typography?.name} pairing`;

  return (
    <Dialog open={Boolean(intent)} onClose={onClose} size="md" labelledBy="auth-prompt-title">
      <div className={styles.carry}>
        <span className={styles.icon}>
          <Icon name={action.icon} size={18} />
        </span>
        {palette ? (
          <div className={styles.strip} aria-hidden="true">
            {ROLE_KEYS.map((role) => (
              <span key={role} style={{ background: palette.colors[role].hex }} />
            ))}
          </div>
        ) : (
          <div className={styles.fontCarry}>
            {sample}
            <span>
              <strong>{typography?.heading.family}</strong> + {typography?.body.family}
            </span>
          </div>
        )}
      </div>

      <h2 id="auth-prompt-title" className={styles.title}>
        {action.title}
      </h2>
      <p className={styles.reason}>{action.reason}</p>

      <div className={styles.box}>
        <p className={styles.boxHead}>
          <Icon name="check" size={14} strokeWidth={2.5} /> {carried} comes with you
        </p>
        <ul className={styles.list}>
          {UNLOCKS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className={styles.actions}>
        <Link href={`/signup?next=${next}`} className="btn btn-coral" onClick={keep}>
          Create free account
        </Link>
        <Link href={`/login?next=${next}`} className="btn btn-light" onClick={keep}>
          Sign in
        </Link>
        <button type="button" className={`btn btn-ghost ${styles.later}`} onClick={onClose}>
          Keep exploring
        </button>
      </div>
      <p className={styles.note}>Preview build: accounts are simulated and stay in this browser.</p>
    </Dialog>
  );
}
